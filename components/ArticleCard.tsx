import Image from 'next/image';
import { VscEye, VscHeart, VscComment } from 'react-icons/vsc';

import { Article } from '@/types';

import styles from '@/styles/ArticleCard.module.css';

// DEV.to descriptions arrive with HTML entities still encoded
const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&quot;': '"',
  '&#39;': "'",
  '&lt;': '<',
  '&gt;': '>',
};

const decodeEntities = (text: string) =>
  text.replace(/&(amp|quot|#39|lt|gt);/g, (match) => ENTITIES[match] ?? match);

interface ArticleCardProps {
  article: Article;
  index: number;
}

const ArticleCard = ({ article, index }: ArticleCardProps) => {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.card}
    >
      <div className={styles.number}>{String(index).padStart(2, '0')}</div>
      
      {article.cover_image && (
        <div className={styles.imageWrapper}>
          <Image
            src={article.cover_image}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 200px"
            className={styles.image}
          />
        </div>
      )}
      
      <div className={styles.content}>
        <div className={styles.main}>
          <h3 className={styles.title}>{decodeEntities(article.title)}</h3>
          <p className={styles.description}>{decodeEntities(article.description)}</p>
        </div>
        
        <div className={styles.footer}>
          <div className={styles.stats}>
            {article.page_views_count != null && (
              <div className={styles.stat} title="Views">
                <VscEye size={13} />
                <span>{article.page_views_count.toLocaleString()}</span>
              </div>
            )}
            
            <div className={styles.stat} title="Reactions">
              <VscHeart size={13} />
              <span>{article.public_reactions_count}</span>
            </div>
            
            <div className={styles.stat} title="Comments">
              <VscComment size={13} />
              <span>{article.comments_count}</span>
            </div>
          </div>
        </div>
      </div>
    </a>
  );
};

export default ArticleCard;
