// Artisan Stories - Real content from Amazon Karigar
export const stories = [
  {
    id: 'aditya-blue-pottery',
    title: 'Aditya Blue Art Pottery',
    quote: 'The city maybe known as the Pink City, but their traditional blue pottery is just as stunning',
    artisan: 'Girdhari',
    craft: 'Aditya Blue Art Pottery',
    region: 'Jaipur',
    posterUrl: 'https://m.media-amazon.com/images/G/31/img18/saheli/Merchandising/3.jpg',
    durationSec: 210 // approx 3:30
  },
  {
    id: 'paljor-bodh-shawls',
    title: 'Bodh Shawl Weavers',
    quote: 'Woven at the foothills of the Himalayas, Bodh shawls are now distributed across the world!',
    artisan: 'Paljor Bodh',
    craft: 'Bodh Shwal Weavers',
    region: 'Himalayas',
    posterUrl: 'https://m.media-amazon.com/images/G/31/img18/saheli/Merchandising/Screenshot_2020-12-24_Amazon_Karigar_Sell_your_handcrafted_products_on_Amazon1.png',
    durationSec: 120 // 2:00 based on YouTube video
  }
];

// Video sources by story ID
export const sourcesById: Record<string, {
  src: string;
  type: string;
  label: string;
}[]> = {
  'aditya-blue-pottery': [
    {
      src: 'https://m.media-amazon.com/images/G/31/img18/Collectibles/video/A_forgotten_art_revived_by_Aditya_Blue_Art_Pottery.mp4',
      type: 'video/mp4',
      label: '720p'
    }
  ],
  'paljor-bodh-shawls': [
    {
      src: 'https://youtu.be/y23ul7EGKug',
      type: 'video/mp4',
      label: '720p'
    }
  ]
};