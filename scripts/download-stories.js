const fs = require('fs-extra');
const path = require('path');
const dotenv = require('dotenv')

const envPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });

const SPACE_ID = process.env.STORYBLOK_SPACE_ID
const TOKEN = process.env.STORYBLOK_TOKEN
const KEY = process.env.STORYBLOK_KEY
const OUTPUT_DIR = path.join(process.cwd(), 'public', 'data')

// Dynamic import for node-fetch
let fetch;

async function getFetch() {
  if (!fetch) {
    const fetchModule = await import('node-fetch');
    fetch = fetchModule.default;
  }
  return fetch;
}

// EU: https://api-us.storyblok.com
// US: https://api-us.storyblok.com
async function fetchStories(page = 1, perPage = 100, stories = []) {
  const fetchFn = await getFetch();
  
  const res = await fetchFn(
    `https://api-us.storyblok.com/v1/spaces/${SPACE_ID}/stories/?page=${page}&per_page=${perPage}`,
    {
      headers: {
        Authorization: TOKEN,
      },
    }
  )
  
  if (!res.ok) {
    throw new Error(`Failed to fetch stories: ${res.status} ${res.statusText}`)
  }
  
  const json = await res.json()
  stories.push(...json.stories)
  
  const total = parseInt(res.headers.get('total'))
  const perPageHeader = parseInt(res.headers.get('per-page'))
  const totalPages = Math.ceil(total / perPageHeader)
  
  if (page < totalPages) {
    return fetchStories(page + 1, perPage, stories)
  }
  
  return stories
}

async function exportStories(stories) {
  const fetchFn = await getFetch();
  
  const exportedStories = await Promise.all(
    stories.map(async (story) => {
      const url = `https://api-us.storyblok.com/v2/cdn/stories/${story.slug}?token=${KEY}&version=published`;
      const res = await fetchFn(url);
      
      if (!res.ok) {
        console.error(`Failed to export story ID ${story.id}: ${res.status} ${res.statusText}`);
        return null; // or throw an error if you want to stop on failure
      }
      
      const json = await res.json();
      // console.log("JSON: ", json)
      return json.story;
    })
  );
  
  // Filter out any null responses (failed exports)
  return exportedStories.filter(Boolean);
}

async function saveStory(story) {
  const parts = story.slug.split('/')
  const filename = parts.pop() + '.json'
  const dir = path.join(OUTPUT_DIR, ...parts)
  
  await fs.mkdir(dir, { recursive: true })
  
  const filePath = path.join(dir, filename)
  await fs.writeFile(filePath, JSON.stringify(story, null, 2))
  console.log(`✅ Saved: ${filePath}`)
  return filePath
}

async function downloadStories() {
  console.log(`Fetching stories for space ${SPACE_ID}...`)
  console.log(`TOKEN:::${TOKEN}...`)
  console.log(`KEY:::${KEY}...`)
  
  const stories = await fetchStories()
  console.log(`Fetched ${stories.length} stories.`)
  
  const exported = await exportStories(stories)
  console.log(`Exported ${exported.length} stories.`)
  
  const savedPaths = []
  for (const story of exported) {
    const savedPath = await saveStory(story)
    savedPaths.push(savedPath)
  }
  
  console.log('🎉 All stories saved following slug structure.')
  return savedPaths
}

module.exports = { downloadStories }