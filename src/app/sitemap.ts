export default async function sitemap() {
  const baseUrl = "https://faynx-streamx.vercel.app";

  return [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/movies`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/tv`,
      lastModified: new Date(),
    },
  ];
}