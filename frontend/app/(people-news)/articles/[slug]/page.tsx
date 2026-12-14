import NewsArticlePage, { generateMetadata } from '../../news/[slug]/page';

export const revalidate = 60;
export { generateMetadata };

export default NewsArticlePage;
