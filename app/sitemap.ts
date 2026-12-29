export default function sitemap() {
  return [
    { url: "https://anime-vision-q5f1.vercel.app", lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: "https://anime-vision-q5f1.vercel.app/?genre=Action", lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: "https://anime-vision-q5f1.vercel.app/?genre=Fantasy", lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: "https://anime-vision-q5f1.vercel.app/?genre=Romance", lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
  ];
}