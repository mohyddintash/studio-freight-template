const { downloadStories } = require('./download-stories')
const { downloadAssets } = require('./download-assets')
const fs = require('fs/promises')
const path = require('path')

// Function to create robots.txt file to prevent indexing
async function createRobotsTxt() {
    const robotsPath = path.join(process.cwd(), 'public', 'robots.txt')
    const robotsContent = `# Vault site - do not index
User-agent: *
Disallow: /

# Block common crawlers explicitly
User-agent: Googlebot
Disallow: /

User-agent: Bingbot
Disallow: /

User-agent: Slurp
Disallow: /

User-agent: DuckDuckBot
Disallow: /
`

    try {
        // Check if robots.txt already exists and backup if needed
        try {
            const existingContent = await fs.readFile(robotsPath, 'utf-8')
            if (!existingContent.includes('Vault site - do not index')) {
                const backupPath = path.join(
                    process.cwd(),
                    'public',
                    'robots.txt.backup'
                )
                await fs.writeFile(backupPath, existingContent)
                console.log(
                    '📄 Backed up existing robots.txt to robots.txt.backup'
                )
            }
        } catch (err) {
            // robots.txt doesn't exist, which is fine
        }

        await fs.writeFile(robotsPath, robotsContent)
        console.log('🤖 Created robots.txt to prevent search engine indexing')
    } catch (err) {
        console.warn('⚠️ Failed to create robots.txt:', err.message)
    }
}

// Function to restore original robots.txt file
async function restoreRobotsTxt() {
    const robotsPath = path.join(process.cwd(), 'public', 'robots.txt')
    const backupPath = path.join(process.cwd(), 'public', 'robots.txt.backup')

    try {
        // Check if backup exists
        await fs.access(backupPath)

        // Restore from backup
        const backupContent = await fs.readFile(backupPath, 'utf-8')
        await fs.writeFile(robotsPath, backupContent)
        await fs.unlink(backupPath) // Remove backup file
        console.log('🤖 Restored original robots.txt from backup')
    } catch (err) {
        // No backup exists, create a default robots.txt that allows indexing
        const defaultRobotsContent = `User-agent: *
Allow: /
`
        try {
            await fs.writeFile(robotsPath, defaultRobotsContent)
            console.log('🤖 Created default robots.txt allowing indexing')
        } catch (writeErr) {
            console.warn('⚠️ Failed to restore robots.txt:', writeErr.message)
        }
    }
}

// Function to recursively find all Vue files, excluding vault.js and composables directory
async function findVueFiles(dir) {
    const files = []

    try {
        const items = await fs.readdir(dir, { withFileTypes: true })

        for (const item of items) {
            const fullPath = path.join(dir, item.name)

            // Skip vault.js explicitly
            if (item.name === 'vault.js') {
                console.log(
                    `  ⏭️ Skipping vault.js to prevent self-modification`
                )
                continue
            }

            // Skip composables directory
            if (item.isDirectory() && item.name === 'composables') {
                console.log(
                    `  ⏭️ Skipping composables directory to avoid modifying composable definitions`
                )
                continue
            }

            if (item.isDirectory()) {
                // Skip common directories that don't contain Vue components
                if (
                    ![
                        'node_modules',
                        '.git',
                        '.nuxt',
                        'dist',
                        'build',
                        'public',
                    ].includes(item.name)
                ) {
                    const subFiles = await findVueFiles(fullPath)
                    files.push(...subFiles)
                }
            } else if (
                item.name.endsWith('.vue') ||
                item.name.endsWith('.js') ||
                item.name.endsWith('.ts')
            ) {
                files.push(fullPath)
            }
        }
    } catch (err) {
        console.warn(`⚠️ Could not read directory ${dir}:`, err.message)
    }

    return files
}

// Function to perform search and replace in composable function calls and imports
async function convertToVaultMode() {
    console.log(
        '🔄 Converting files to use vault mode (composable calls and imports)...'
    )

    const projectRoot = process.cwd()
    const filesToProcess = await findVueFiles(projectRoot)

    let filesModified = 0

    for (const filePath of filesToProcess) {
        try {
            console.log(
                `\n📄 Processing: ${path.relative(projectRoot, filePath)}`
            )

            let content = await fs.readFile(filePath, 'utf-8')
            let modified = false

            // Check what composables this file uses
            const hasUseAsyncStory =
                content.includes('useAsyncStory') &&
                !content.includes('useJsonStory')
            const hasUseSettings =
                content.includes('useSettings') &&
                !content.includes('useJsonSettings')
            const hasJsonComposables =
                content.includes('useJsonStory') ||
                content.includes('useJsonSettings') ||
                content.includes('useJsonStoryQuery') ||
                content.includes('useJsonGetAllStories') ||
                content.includes('useJsonStorySearch') ||
                content.includes('useJsonStoryblokTags')

            if (!hasUseAsyncStory && !hasUseSettings && !hasJsonComposables) {
                console.log(
                    `  ⏭️ No relevant Storyblok composables found, skipping`
                )
                continue
            }

            if (hasJsonComposables && !hasUseAsyncStory && !hasUseSettings) {
                console.log(
                    `  ⚠️ File contains JSON composables but no non-JSON composables, skipping to avoid re-conversion`
                )
                continue
            }

            console.log(
                `  🔍 Found Storyblok composables, processing calls and imports...`
            )

            // Update imports for useSettings
            if (hasUseSettings) {
                const importSettingsRegex =
                    /import\s*\{\s*([^}]*?)useSettings([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g
                const importSettingsMatch = content.match(importSettingsRegex)
                if (importSettingsMatch) {
                    console.log(
                        `  🔄 Updating import for useSettings to useJsonSettings`
                    )
                    content = content.replace(
                        importSettingsRegex,
                        (match, before, after) => {
                            // Preserve other imported items
                            const otherImports = [
                                ...(before
                                    ? before
                                          .split(',')
                                          .map((s) => s.trim())
                                          .filter((s) => s)
                                    : []),
                                ...(after
                                    ? after
                                          .split(',')
                                          .map((s) => s.trim())
                                          .filter((s) => s)
                                    : []),
                            ]
                            const newImports = otherImports.length
                                ? `{ ${otherImports.join(
                                      ', '
                                  )}, useJsonSettings }`
                                : '{ useJsonSettings }'
                            return `import ${newImports} from '~/composables/storyblok'`
                        }
                    )
                    modified = true
                }

                // Handle { settings, refreshKey } = useSettings()
                const settingsWithRefreshRegex =
                    /const\s*\{\s*settings\s*,\s*refreshKey\s*\}\s*=\s*useSettings\s*\(/g
                const settingsWithRefreshMatches = content.match(
                    settingsWithRefreshRegex
                )
                if (settingsWithRefreshMatches) {
                    console.log(
                        `  🔄 Replacing useSettings with refreshKey (order 1): ${settingsWithRefreshMatches.length} matches`
                    )
                    content = content.replace(
                        settingsWithRefreshRegex,
                        'const { settings } = useJsonSettings('
                    )
                    modified = true
                }

                // Handle { refreshKey, settings } = useSettings()
                const settingsWithRefreshReverseRegex =
                    /const\s*\{\s*refreshKey\s*,\s*settings\s*\}\s*=\s*useSettings\s*\(/g
                const settingsWithRefreshReverseMatches = content.match(
                    settingsWithRefreshReverseRegex
                )
                if (settingsWithRefreshReverseMatches) {
                    console.log(
                        `  🔄 Replacing useSettings with refreshKey (order 2): ${settingsWithRefreshReverseMatches.length} matches`
                    )
                    content = content.replace(
                        settingsWithRefreshReverseRegex,
                        'const { settings } = useJsonSettings('
                    )
                    modified = true
                }

                // Handle { settings } = useSettings()
                const settingsRegex =
                    /const\s*\{\s*settings\s*\}\s*=\s*useSettings\s*\(/g
                const settingsMatches = content.match(settingsRegex)
                if (settingsMatches) {
                    console.log(
                        `  🔄 Replacing useSettings without refreshKey: ${settingsMatches.length} matches`
                    )
                    content = content.replace(
                        settingsRegex,
                        'const { settings } = useJsonSettings('
                    )
                    modified = true
                }
            }

            // Update imports for useAsyncStory
            if (hasUseAsyncStory) {
                const importAsyncStoryRegex =
                    /import\s*\{\s*([^}]*?)useAsyncStory([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g
                const importAsyncStoryMatch = content.match(
                    importAsyncStoryRegex
                )
                if (importAsyncStoryMatch) {
                    console.log(
                        `  🔄 Updating import for useAsyncStory to useJsonStory`
                    )
                    content = content.replace(
                        importAsyncStoryRegex,
                        (match, before, after) => {
                            // Preserve other imported items
                            const otherImports = [
                                ...(before
                                    ? before
                                          .split(',')
                                          .map((s) => s.trim())
                                          .filter((s) => s)
                                    : []),
                                ...(after
                                    ? after
                                          .split(',')
                                          .map((s) => s.trim())
                                          .filter((s) => s)
                                    : []),
                            ]
                            const newImports = otherImports.length
                                ? `{ ${otherImports.join(', ')}, useJsonStory }`
                                : '{ useJsonStory }'
                            return `import ${newImports} from '~/composables/storyblok'`
                        }
                    )
                    modified = true
                }

                // Handle { story, refreshKey } = await useAsyncStory()
                const asyncStoryWithRefreshRegex =
                    /const\s*\{\s*story\s*,\s*refreshKey\s*\}\s*=\s*await\s+useAsyncStory\s*\(/g
                const asyncStoryWithRefreshMatches = content.match(
                    asyncStoryWithRefreshRegex
                )
                if (asyncStoryWithRefreshMatches) {
                    console.log(
                        `  🔄 Replacing useAsyncStory with refreshKey (order 1): ${asyncStoryWithRefreshMatches.length} matches`
                    )
                    content = content.replace(
                        asyncStoryWithRefreshRegex,
                        'const { story } = await useJsonStory('
                    )
                    modified = true
                }

                // Handle { refreshKey, story } = await useAsyncStory()
                const asyncStoryWithRefreshReverseRegex =
                    /const\s*\{\s*refreshKey\s*,\s*story\s*\}\s*=\s*await\s+useAsyncStory\s*\(/g
                const asyncStoryWithRefreshReverseMatches = content.match(
                    asyncStoryWithRefreshReverseRegex
                )
                if (asyncStoryWithRefreshReverseMatches) {
                    console.log(
                        `  🔄 Replacing useAsyncStory with refreshKey (order 2): ${asyncStoryWithRefreshReverseMatches.length} matches`
                    )
                    content = content.replace(
                        asyncStoryWithRefreshReverseRegex,
                        'const { story } = await useJsonStory('
                    )
                    modified = true
                }

                // Handle { story } = await useAsyncStory()
                const asyncStoryRegex =
                    /const\s*\{\s*story\s*\}\s*=\s*await\s+useAsyncStory\s*\(/g
                const asyncStoryMatches = content.match(asyncStoryRegex)
                if (asyncStoryMatches) {
                    console.log(
                        `  🔄 Replacing useAsyncStory without refreshKey: ${asyncStoryMatches.length} matches`
                    )
                    content = content.replace(
                        asyncStoryRegex,
                        'const { story } = await useJsonStory('
                    )
                    modified = true
                }
            }

            // Replace other composables with word boundaries
            const otherReplacements = [
                {
                    pattern: /\buseAsyncStoryQuery\b/g,
                    replacement: 'useJsonStoryQuery',
                    name: 'useAsyncStoryQuery',
                    importPattern:
                        /import\s*\{\s*([^}]*?)useAsyncStoryQuery([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g,
                    importReplacement: 'useJsonStoryQuery',
                    condition:
                        content.includes('useAsyncStoryQuery') &&
                        !content.includes('useJsonStoryQuery'),
                },
                {
                    pattern: /\buseGetAllStories\b/g,
                    replacement: 'useJsonGetAllStories',
                    name: 'useGetAllStories',
                    importPattern:
                        /import\s*\{\s*([^}]*?)useGetAllStories([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g,
                    importReplacement: 'useJsonGetAllStories',
                    condition:
                        content.includes('useGetAllStories') &&
                        !content.includes('useJsonGetAllStories'),
                },
                {
                    pattern: /\buseStorySearch\b/g,
                    replacement: 'useJsonStorySearch',
                    name: 'useStorySearch',
                    importPattern:
                        /import\s*\{\s*([^}]*?)useStorySearch([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g,
                    importReplacement: 'useJsonStorySearch',
                    condition:
                        content.includes('useStorySearch') &&
                        !content.includes('useJsonStorySearch'),
                },
                {
                    pattern: /\buseStoryblokTags\b/g,
                    replacement: 'useJsonStoryblokTags',
                    name: 'useStoryblokTags',
                    importPattern:
                        /import\s*\{\s*([^}]*?)useStoryblokTags([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g,
                    importReplacement: 'useJsonStoryblokTags',
                    condition:
                        content.includes('useStoryblokTags') &&
                        !content.includes('useJsonStoryblokTags'),
                },
            ]

            for (const replacement of otherReplacements) {
                if (replacement.condition) {
                    // Update imports for other composables
                    if (replacement.importPattern) {
                        const importMatch = content.match(
                            replacement.importPattern
                        )
                        if (importMatch) {
                            console.log(
                                `  🔄 Updating import for ${replacement.name} to ${replacement.importReplacement}`
                            )
                            content = content.replace(
                                replacement.importPattern,
                                (match, before, after) => {
                                    // Preserve other imported items
                                    const otherImports = [
                                        ...(before
                                            ? before
                                                  .split(',')
                                                  .map((s) => s.trim())
                                                  .filter((s) => s)
                                            : []),
                                        ...(after
                                            ? after
                                                  .split(',')
                                                  .map((s) => s.trim())
                                                  .filter((s) => s)
                                            : []),
                                    ]
                                    const newImports = otherImports.length
                                        ? `{ ${otherImports.join(', ')}, ${
                                              replacement.importReplacement
                                          } }`
                                        : `{ ${replacement.importReplacement} }`
                                    return `import ${newImports} from '~/composables/storyblok'`
                                }
                            )
                            modified = true
                        }
                    }

                    // Replace composable usage
                    const matches = content.match(replacement.pattern)
                    if (matches) {
                        console.log(
                            `  🔄 Replacing ${replacement.name}: ${matches.length} matches`
                        )
                        content = content.replace(
                            replacement.pattern,
                            replacement.replacement
                        )
                        modified = true
                    }
                }
            }

            // Write file if modified
            if (modified) {
                await fs.writeFile(filePath, content, 'utf-8')
                console.log(`  ✅ File modified and saved`)
                filesModified++

                // Verify changes
                const verifyContent = await fs.readFile(filePath, 'utf-8')
                if (
                    verifyContent.includes('useJsonStory') ||
                    verifyContent.includes('useJsonSettings') ||
                    verifyContent.includes('useJsonStoryQuery') ||
                    verifyContent.includes('useJsonGetAllStories') ||
                    verifyContent.includes('useJsonStorySearch') ||
                    verifyContent.includes('useJsonStoryblokTags')
                ) {
                    console.log(
                        `  ✅ Verification: JSON composables found in saved file`
                    )
                } else {
                    console.log(
                        `  ❌ Verification failed: JSON composables not found in saved file`
                    )
                    console.log(
                        `  ℹ️ Content sample:\n${verifyContent.slice(0, 200)}`
                    )
                }
            } else {
                console.log(`  ⏭️ No changes made`)
            }
        } catch (err) {
            console.warn(`⚠️ Error processing ${filePath}:`, err.message)
        }
    }

    console.log(`\n🎉 Conversion complete! Modified ${filesModified} files.`)
}

// Function to revert vault mode changes in composable function calls and imports
async function revertFromVaultMode() {
    console.log(
        '🔄 Reverting files from vault mode (composable calls and imports)...'
    )

    const projectRoot = process.cwd()
    const filesToProcess = await findVueFiles(projectRoot)

    let filesModified = 0

    // Restore original robots.txt
    await restoreRobotsTxt()

    for (const filePath of filesToProcess) {
        try {
            console.log(
                `\n📄 Reverting: ${path.relative(projectRoot, filePath)}`
            )

            let content = await fs.readFile(filePath, 'utf-8')
            let modified = false

            // Skip files that don't use json composables
            if (
                !content.includes('useJsonSettings') &&
                !content.includes('useJsonStory') &&
                !content.includes('useJsonStoryQuery') &&
                !content.includes('useJsonGetAllStories') &&
                !content.includes('useJsonStorySearch') &&
                !content.includes('useJsonStoryblokTags')
            ) {
                console.log(`  ⏭️ No JSON composables found, skipping`)
                continue
            }

            // Revert useJsonSettings calls and imports
            const jsonSettingsRegex =
                /const\s*\{\s*settings\s*\}\s*=\s*useJsonSettings\s*\(/g
            const jsonSettingsMatches = content.match(jsonSettingsRegex)
            if (jsonSettingsMatches) {
                console.log(
                    `  ↩️ Reverting useJsonSettings calls: ${jsonSettingsMatches.length} matches`
                )
                content = content.replace(
                    jsonSettingsRegex,
                    'const { settings, refreshKey } = useSettings('
                )
                modified = true

                // Update import for useJsonSettings
                const importJsonSettingsRegex =
                    /import\s*\{\s*([^}]*?)useJsonSettings([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g
                const importJsonSettingsMatch = content.match(
                    importJsonSettingsRegex
                )
                if (importJsonSettingsMatch) {
                    console.log(
                        `  ↩️ Reverting import for useJsonSettings to useSettings`
                    )
                    content = content.replace(
                        importJsonSettingsRegex,
                        (match, before, after) => {
                            const otherImports = [
                                ...(before
                                    ? before
                                          .split(',')
                                          .map((s) => s.trim())
                                          .filter((s) => s)
                                    : []),
                                ...(after
                                    ? after
                                          .split(',')
                                          .map((s) => s.trim())
                                          .filter((s) => s)
                                    : []),
                            ]
                            const newImports = otherImports.length
                                ? `{ ${otherImports.join(', ')}, useSettings }`
                                : '{ useSettings }'
                            return `import ${newImports} from '~/composables/storyblok'`
                        }
                    )
                    modified = true
                }
            }

            // Revert useJsonStory calls and imports
            const jsonStoryRegex =
                /const\s*\{\s*story\s*\}\s*=\s*await\s+useJsonStory\s*\(/g
            const jsonStoryMatches = content.match(jsonStoryRegex)
            if (jsonStoryMatches) {
                console.log(
                    `  ↩️ Reverting useJsonStory calls: ${jsonStoryMatches.length} matches`
                )
                content = content.replace(
                    jsonStoryRegex,
                    'const { story, refreshKey } = await useAsyncStory('
                )
                modified = true

                // Update import for useJsonStory
                const importJsonStoryRegex =
                    /import\s*\{\s*([^}]*?)useJsonStory([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g
                const importJsonStoryMatch = content.match(importJsonStoryRegex)
                if (importJsonStoryMatch) {
                    console.log(
                        `  ↩️ Reverting import for useJsonStory to useAsyncStory`
                    )
                    content = content.replace(
                        importJsonStoryRegex,
                        (match, before, after) => {
                            const otherImports = [
                                ...(before
                                    ? before
                                          .split(',')
                                          .map((s) => s.trim())
                                          .filter((s) => s)
                                    : []),
                                ...(after
                                    ? after
                                          .split(',')
                                          .map((s) => s.trim())
                                          .filter((s) => s)
                                    : []),
                            ]
                            const newImports = otherImports.length
                                ? `{ ${otherImports.join(
                                      ', '
                                  )}, useAsyncStory }`
                                : '{ useAsyncStory }'
                            return `import ${newImports} from '~/composables/storyblok'`
                        }
                    )
                    modified = true
                }
            }

            // Revert other composables and their imports
            const revertReplacements = [
                {
                    pattern: /\buseJsonStoryQuery\b/g,
                    replacement: 'useAsyncStoryQuery',
                    name: 'useJsonStoryQuery',
                    importPattern:
                        /import\s*\{\s*([^}]*?)useJsonStoryQuery([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g,
                    importReplacement: 'useAsyncStoryQuery',
                },
                {
                    pattern: /\buseJsonGetAllStories\b/g,
                    replacement: 'useGetAllStories',
                    name: 'useJsonGetAllStories',
                    importPattern:
                        /import\s*\{\s*([^}]*?)useJsonGetAllStories([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g,
                    importReplacement: 'useGetAllStories',
                },
                {
                    pattern: /\buseJsonStorySearch\b/g,
                    replacement: 'useStorySearch',
                    name: 'useJsonStorySearch',
                    importPattern:
                        /import\s*\{\s*([^}]*?)useJsonStorySearch([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g,
                    importReplacement: 'useStorySearch',
                },
                {
                    pattern: /\buseJsonStoryblokTags\b/g,
                    replacement: 'useStoryblokTags',
                    name: 'useJsonStoryblokTags',
                    importPattern:
                        /import\s*\{\s*([^}]*?)useJsonStoryblokTags([^}]*?)\}\s*from\s*['"]~\/composables\/storyblok['"]/g,
                    importReplacement: 'useStoryblokTags',
                },
            ]

            for (const replacement of revertReplacements) {
                // Revert composable usage
                const matches = content.match(replacement.pattern)
                if (matches) {
                    console.log(
                        `  ↩️ Reverting ${replacement.name}: ${matches.length} matches`
                    )
                    content = content.replace(
                        replacement.pattern,
                        replacement.replacement
                    )
                    modified = true
                }

                // Revert import
                if (replacement.importPattern) {
                    const importMatch = content.match(replacement.importPattern)
                    if (importMatch) {
                        console.log(
                            `  ↩️ Reverting import for ${replacement.name} to ${replacement.importReplacement}`
                        )
                        content = content.replace(
                            replacement.importPattern,
                            (match, before, after) => {
                                const otherImports = [
                                    ...(before
                                        ? before
                                              .split(',')
                                              .map((s) => s.trim())
                                              .filter((s) => s)
                                        : []),
                                    ...(after
                                        ? after
                                              .split(',')
                                              .map((s) => s.trim())
                                              .filter((s) => s)
                                        : []),
                                ]
                                const newImports = otherImports.length
                                    ? `{ ${otherImports.join(', ')}, ${
                                          replacement.importReplacement
                                      } }`
                                    : `{ ${replacement.importReplacement} }`
                                return `import ${newImports} from '~/composables/storyblok'`
                            }
                        )
                        modified = true
                    }
                }
            }

            // Write file if modified
            if (modified) {
                await fs.writeFile(filePath, content, 'utf-8')
                console.log(
                    `✅ Reverted: ${path.relative(projectRoot, filePath)}`
                )
                filesModified++

                // Verify no JSON composables remain
                const verifyContent = await fs.readFile(filePath, 'utf-8')
                if (
                    !verifyContent.includes('useJsonStory') &&
                    !verifyContent.includes('useJsonSettings') &&
                    !verifyContent.includes('useJsonStoryQuery') &&
                    !verifyContent.includes('useJsonGetAllStories') &&
                    !verifyContent.includes('useJsonStorySearch') &&
                    !verifyContent.includes('useJsonStoryblokTags')
                ) {
                    console.log(
                        `  ✅ Verification: No JSON composables remain in saved file`
                    )
                } else {
                    console.log(
                        `  ❌ Verification failed: JSON composables still present in saved file`
                    )
                    console.log(
                        `  ℹ️ Content sample:\n${verifyContent.slice(0, 200)}`
                    )
                }
            } else {
                console.log(`  ⏭️ No changes made`)
            }
        } catch (err) {
            console.warn(`⚠️ Error processing ${filePath}:`, err.message)
        }
    }

    console.log(`🎉 Revert complete! Modified ${filesModified} files.`)
}

async function runVault() {
    try {
        console.log('🚀 Starting story and asset sync...')

        // Download stories and assets
        const jsonPaths = await downloadStories()
        console.log(`📄 Downloaded ${jsonPaths.length} stories.`)

        for (const path of jsonPaths) {
            console.log(`📥 Downloading assets for ${path}...`)
            await downloadAssets(path)
        }

        console.log('🎉 All stories and assets synced.')

        // Create robots.txt to prevent indexing
        await createRobotsTxt()

        // Convert files to use vault mode
        await convertToVaultMode()
    } catch (err) {
        console.error('❌ Error during vault sync:', err)
        process.exit(1)
    }
}

// Check command line arguments
const args = process.argv.slice(2)

if (args.includes('--revert')) {
    revertFromVaultMode()
} else {
    runVault()
}
