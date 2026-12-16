import { Metadata } from "next";
import { cacheLife } from "next/cache";
import { VscBook, VscLinkExternal, VscGlobe } from "react-icons/vsc";

import ArticleCard from "@/components/ArticleCard";

import { getSocial } from "@/portfolio.config";
import { Article } from "@/types";

import styles from "@/styles/ArticlesPage.module.css";

export const metadata: Metadata = {
  title: "Articles",
};

async function getArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("minutes");

  const apiKey = process.env.DEV_TO_API_KEY;
  const username = getSocial("devto")?.handle;

  // With an API key we get view counts; without one, fall back to the public feed
  const url = apiKey
    ? "https://dev.to/api/articles/me/published?per_page=6"
    : `https://dev.to/api/articles?username=${username}&per_page=6`;

  try {
    const res = await fetch(url, {
      headers: apiKey ? { "api-key": apiKey } : {},
    });

    if (!res.ok) {
      console.error(
        `Failed to fetch articles: ${res.status} ${res.statusText}`,
      );
      return [];
    }

    return res.json();
  } catch (error) {
    console.error("Failed to fetch articles:", error);
    return [];
  }
}

export default async function ArticlesPage() {
  const articles = await getArticles();
  const hasViews = articles.some((article) => article.page_views_count != null);
  const totalViews = articles.reduce(
    (sum, article) => sum + (article.page_views_count ?? 0),
    0,
  );
  const devto = getSocial("devto");

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerMain}>
            <div className={styles.iconWrapper}>
              <VscBook className={styles.icon} size={24} />
            </div>

            <div className={styles.headerContent}>
              <div className={styles.headerTop}>
                <h1 className={styles.title}>Articles</h1>
                <div className={styles.stats}>
                  <div className={styles.stat}>
                    <VscGlobe size={14} />
                    <span>{articles.length} posts</span>
                  </div>
                  {hasViews && (
                    <>
                      <div className={styles.divider} />
                      <div className={styles.stat}>
                        <span>{totalViews.toLocaleString()} views</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <p className={styles.subtitle}>
                Technical writing on web development. Sharing insights,
                tutorials, and lessons learned from building real-world
                applications.
              </p>
            </div>
          </div>

          {devto && (
            <a
              href={devto.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.profileLink}
            >
              <span>DEV.to</span>
              <VscLinkExternal size={14} />
            </a>
          )}
        </header>

        {articles.length === 0 ? (
          <div className={styles.empty}>
            <VscBook size={28} className={styles.emptyIcon} />
            <p className={styles.emptyTitle}>No articles to show right now</p>
            <p className={styles.emptyText}>
              DEV.to didn&apos;t respond. You can still read everything on my
              profile.
            </p>
            {devto && (
              <a
                href={devto.href}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.profileLink}
              >
                <span>Open DEV.to</span>
                <VscLinkExternal size={14} />
              </a>
            )}
          </div>
        ) : (
          <div className={styles.articlesList}>
            {articles.map((article, index) => (
              <ArticleCard
                key={article.id}
                article={article}
                index={index + 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
