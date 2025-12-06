const { downloadStories } = require('./download-stories')
const { downloadAssets } = require('./download-assets')
const fs = require('fs/promises')
const path = require('path')

// Function to create robots.txt file to prevent indexing
async function createRobotsTxt() {
    const robotsPath = path.join(process.cwd(), 'robots.txt')
    const robotsContent = `
User-agent: *
Disallow: /
`
    
    try {
        // Check if robots.txt already exists and backup if needed
        try {
            const existingContent = await fs.readFile(robotsPath, 'utf-8')
            if (!existingContent.includes('Vault site - do not index')) {
                const backupPath = path.join(process.cwd(), 'robots.txt.backup')
                await fs.writeFile(backupPath, existingContent)
                console.log('📄 Backed up existing robots.txt to robots.txt.backup')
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
    const robotsPath = path.join(process.cwd(), 'robots.txt')
    const backupPath = path.join(process.cwd(), 'robots.txt.backup')
    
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
async function findVueFiles(dir) {
    const files = []

    try {
        const items = await fs.readdir(dir, { withFileTypes: true })

        for (const item of items) {
            const fullPath = path.join(dir, item.name)

            if (item.isDirectory()) {
                // Skip common directories that don't contain Vue components
                if (
                    ![
                        'node_modules',
                        '.git',
                        '.nuxt',
                        'dist',
                        'build',
                       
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

// Function to perform search and replace in files
async function convertToVaultMode() {
    console.log('🔄 Converting files to use vault mode...')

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

            // Check if file already imports from json-stories (skip if already converted)
            if (content.includes('json-stories.js') || content.includes('json-settings.js')) {
                console.log(`  ⏭️ Already converted, skipping`)
                continue
            }

            // Check if this file uses useAsyncStory or useSettings
            if (
                !content.includes('useAsyncStory') &&
                !content.includes('useSettings')
            ) {
                console.log(
                    `  ⏭️ No useAsyncStory or useSettings found, skipping`
                )
                continue
            }

            console.log(`  🔍 Found Storyblok composables, processing...`)

            // Add import for useJsonStory if useAsyncStory is present
            const hasStoryImport =
                /import\s*{\s*([^}]*useAsyncStory[^}]*)\s*}/.test(content)
            const hasSettingsImport =
                /import\s*{\s*([^}]*useSettings[^}]*)\s*}/.test(content)

            if (hasStoryImport) {
                console.log(`  📦 Updating import for useJsonStory`)
                content = content.replace(
                    /import\s*{\s*([^}]*useAsyncStory[^}]*)\s*}\s*from\s*['"`]([^'"`]*stories[^'"`]*)['"`]/g,
                    (match, imports, from) => {
                        const newImports = imports.replace(
                            /useAsyncStory/g,
                            'useJsonStory'
                        )
                        return `import { ${newImports} } from '~/composables/storyblok/json-stories.js'`
                    }
                )
                modified = true
            }

            if (hasSettingsImport) {
                console.log(`  📦 Updating import for useSettings`)
                content = content.replace(
                    /import\s*{\s*([^}]*useSettings[^}]*)\s*}\s*from\s*['"`]([^'"`]*settings[^'"`]*)['"`]/g,
                    (match, imports, from) => {
                        const newImports = imports.replace(
                            /useSettings/g,
                            'useSettings'
                        )
                        return `import { ${newImports} } from '~/composables/storyblok/json-settings.js'`
                    }
                )
                modified = true
            }

            // Add imports if no existing imports but composables are used
            if (!hasStoryImport && !hasSettingsImport) {
                const scriptSetupMatch = content.match(/<script setup>/)
                if (scriptSetupMatch) {
                    const insertPos =
                        scriptSetupMatch.index + scriptSetupMatch[0].length
                    let newImports = ''

                    if (content.includes('useAsyncStory')) {
                        newImports +=
                            "\nimport { useAsyncStory  } from '~/composables/storyblok/stories.js'"
                    }
                    if (content.includes('useSettings')) {
                        newImports +=
                            "\nimport { useSettings  } from '~/composables/storyblok/settings.js'"
                    }

                    if (newImports) {
                        content =
                            content.slice(0, insertPos) +
                            newImports +
                            '\n' +
                            content.slice(insertPos)
                        modified = true
                        console.log(`  📦 Added new imports`)
                    }
                }
            }

            // Replace useSettings calls with useSettings
            // Pattern: const { settings, refreshKey } = useSettings(...)
            const settingsWithRefreshRegex =
                /const\s*{\s*settings\s*,\s*refreshKey\s*}\s*=\s*useSettings\s*\(/g
            const settingsRefreshMatches = content.match(
                settingsWithRefreshRegex
            )
            if (settingsRefreshMatches) {
                console.log(
                    `  🔄 Replacing useSettings with refreshKey: ${settingsRefreshMatches.length} matches`
                )
                content = content.replace(
                    settingsWithRefreshRegex,
                    'const { settings, refreshKey } = useSettings('
                )
                modified = true
            }

            // Pattern: const { settings } = useSettings(...)
            const settingsRegex =
                /const\s*{\s*settings\s*}\s*=\s*useSettings\s*\(/g
            const settingsMatches = content.match(settingsRegex)
            if (settingsMatches) {
                console.log(
                    `  🔄 Replacing useSettings without refreshKey: ${settingsMatches.length} matches`
                )
                content = content.replace(
                    settingsRegex,
                    'const { settings, refreshKey } = useSettings('
                )
                modified = true
            }

            // Replace useAsyncStory calls with useJsonStory
            // Pattern: const { story, refreshKey } = await useAsyncStory(...)
            const asyncStoryWithRefreshRegex =
                /const\s*{\s*story\s*,\s*refreshKey\s*}\s*=\s*await\s+useAsyncStory\s*\(/g
            const refreshMatches = content.match(asyncStoryWithRefreshRegex)
            if (refreshMatches) {
                console.log(
                    `  🔄 Replacing useAsyncStory with refreshKey: ${refreshMatches.length} matches`
                )
                content = content.replace(
                    asyncStoryWithRefreshRegex,
                    'const { story, refreshKey } = await useAsyncStory('
                )
                modified = true
            }

            // Pattern: const { story } = await useAsyncStory(...)
            const asyncStoryRegex =
                /const\s*{\s*story\s*}\s*=\s*await\s+useAsyncStory\s*\(/g
            const storyMatches = content.match(asyncStoryRegex)
            if (storyMatches) {
                console.log(
                    `  🔄 Replacing useAsyncStory without refreshKey: ${storyMatches.length} matches`
                )
                content = content.replace(
                    asyncStoryRegex,
                    'const { story, refreshKey } = await useAsyncStory('
                )
                modified = true
            }

            // Remove refreshKey usage in templates
            const refreshKeyRegex = /\s*:key="refreshKey"/g
            const keyMatches = content.match(refreshKeyRegex)
            if (keyMatches) {
                console.log(
                    `  🗑️ Removing refreshKey usage: ${keyMatches.length} matches`
                )
                content = content.replace(refreshKeyRegex, '')
                modified = true
            }

            // Replace other story query composables
            const replacements = [
                {
                    from: /useAsyncStoryQuery/g,
                    to: 'useAsyncStoryQuery',
                    name: 'useAsyncStoryQuery',
                },
                {
                    from: /useGetAllStories/g,
                    to: 'useGetAllStories',
                    name: 'useGetAllStories',
                },
                {
                    from: /useStorySearch/g,
                    to: 'useStorySearch',
                    name: 'useStorySearch',
                },
                {
                    from: /useStoryblokTags/g,
                    to: 'useStoryblokTags',
                    name: 'useStoryblokTags',
                },
                {
                    from: /\buseSettings\b/g,
                    to: 'useSettings',
                    name: 'useSettings',
                },
            ]

            for (const replacement of replacements) {
                if (content.match(replacement.from)) {
                    console.log(`  🔄 Replacing ${replacement.name}`)
                    content = content.replace(replacement.from, replacement.to)
                    modified = true
                }
            }

            // If changes were made, write the file back
            if (modified) {
                await fs.writeFile(filePath, content, 'utf-8')
                console.log(`  ✅ File modified and saved`)
                filesModified++

                // Verify the change was written
                const verifyContent = await fs.readFile(filePath, 'utf-8')
                if (verifyContent.includes('useJsonStory') || verifyContent.includes('useSettings')) {
                    console.log(
                        `  ✅ Verification: JSON composables found in saved file`
                    )
                } else {
                    console.log(
                        `  ❌ Verification failed: JSON composables not found in saved file`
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

// Revert vault mode changes
async function revertFromVaultMode() {
    console.log('🔄 Reverting files from vault mode...')

    const projectRoot = process.cwd()
    const filesToProcess = await findVueFiles(projectRoot)

    let filesModified = 0

    // Restore original robots.txt
    await restoreRobotsTxt()

    for (const filePath of filesToProcess) {
        try {
            let content = await fs.readFile(filePath, 'utf-8')
            let modified = false

            // Skip files that don't use json composables
            if (!content.includes('json-stories.js') && !content.includes('json-settings.js')) {
                continue
            }

            console.log(`📄 Reverting: ${path.relative(projectRoot, filePath)}`)

            // Revert useJsonStory imports back to useAsyncStory
            const storyImportRegex =
                /import\s*{\s*([^}]*useJsonStory[^}]*)\s*}\s*from\s*['"`]~\/composables\/storyblok\/json-stories\.js['"`]/g
            if (content.match(storyImportRegex)) {
                content = content.replace(storyImportRegex, (match, imports) => {
                    const newImports = imports.replace(
                        /useJsonStory/g,
                        'useAsyncStory'
                    )
                    return `import { ${newImports} } from '~/composables/storyblok/stories.js'`
                })
                modified = true
            }

            // Revert useSettings imports back to useSettings
            const settingsImportRegex =
                /import\s*{\s*([^}]*useSettings[^}]*)\s*}\s*from\s*['"`]~\/composables\/storyblok\/json-settings\.js['"`]/g
            if (content.match(settingsImportRegex)) {
                content = content.replace(
                    settingsImportRegex,
                    (match, imports) => {
                        const newImports = imports.replace(
                            /useSettings/g,
                            'useSettings'
                        )
                        return `import { ${newImports} } from '~/composables/storyblok/settings.js'`
                    }
                )
                modified = true
            }

            // Revert useSettings calls back to useSettings
            const jsonSettingsRegex =
                /const\s*{\s*settings\s*}\s*=\s*useSettings\s*\(/g
            if (content.match(jsonSettingsRegex)) {
                content = content.replace(
                    jsonSettingsRegex,
                    'const { settings, refreshKey } = useSettings('
                )
                modified = true
            }

            // Revert useJsonStory calls back to useAsyncStory
            const jsonStoryRegex =
                /const\s*{\s*story\s*}\s*=\s*await\s+useJsonStory\s*\(/g
            if (content.match(jsonStoryRegex)) {
                content = content.replace(
                    jsonStoryRegex,
                    'const { story, refreshKey } = await useAsyncStory('
                )
                modified = true
            }

            // Revert other composables
            content = content.replace(/useAsyncStoryQuery/g, 'useAsyncStoryQuery')
            content = content.replace(/useGetAllStories/g, 'useGetAllStories')
            content = content.replace(/useStorySearch/g, 'useStorySearch')
            content = content.replace(/useStoryblokTags/g, 'useStoryblokTags')
            content = content.replace(/useSettings/g, 'useSettings')

            if (modified) {
                await fs.writeFile(filePath, content, 'utf-8')
                console.log(
                    `✅ Reverted: ${path.relative(projectRoot, filePath)}`
                )
                filesModified++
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

const args = process.argv.slice(2)

if (args.includes('--revert')) {
    revertFromVaultMode()
} else {
    runVault()
}