import { useState } from "react";

import { directionOf, useFormatDate, useT } from "../i18n/language";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { ARTICLES, type ArticleStatus } from "./articlesData";
import { MockupAction } from "./MockupAction";
import { MockupPage } from "./MockupPage";
import { WebsiteTabs } from "./WebsiteTabs";

const HEADERS = [
  "articles.colTitle",
  "articles.colAuthor",
  "meetings.colDate",
  "language.label",
  "sessions.status",
  "articles.colActions",
] as const;
const STATUS_TONES = { DRAFT: "yellow", PUBLISHED: "green", UNPUBLISHED: "grey" } as const;

/** Skiss av Fas 5: Admin förhandsgranskar, publicerar och avpublicerar artiklar. */
export function WebsiteArticlesPage() {
  const t = useT();
  const formatDate = useFormatDate();
  // Bara ändringarna sparas i minnet. En artikel som inte står här har kvar sin status ur exempeldatan.
  const [changed, setChanged] = useState<Record<string, ArticleStatus>>({});
  const [previewId, setPreviewId] = useState<string | null>(null);
  const preview = ARTICLES.find((article) => article.id === previewId);

  return (
    <MockupPage
      titleKey="website.articles"
      introKey="articles.intro"
      phase={5}
      action={<MockupAction>{t("articles.add")}</MockupAction>}
    >
      <WebsiteTabs />
      <div className="overflow-x-auto rounded-2xl border border-card-line bg-surface">
        <table className="w-full min-w-[60rem] border-collapse text-start text-sm">
          <thead className="bg-paper/60">
            <tr>
              {HEADERS.map((key) => (
                <th key={key} scope="col" className="px-4 py-3 text-start font-semibold">
                  {t(key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ARTICLES.map((article) => {
              const { id, title } = article;
              const status = changed[id] ?? article.status;
              const published = status === "PUBLISHED";
              return (
                <tr key={id} className="border-t border-card-line">
                  <th scope="row" lang={article.language} className="px-4 py-3 text-start font-semibold">
                    <bdi>{title}</bdi>
                  </th>
                  <td className="px-4 py-3">{article.author}</td>
                  <td className="px-4 py-3">{formatDate(article.date)}</td>
                  <td className="px-4 py-3">{t(`articles.language.${article.language}`)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={STATUS_TONES[status]}>{t(`articles.status.${status}`)}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        className="text-sm"
                        aria-label={t("articles.previewFor", { title })}
                        onClick={() => setPreviewId(id)}
                      >
                        {t("articles.preview")}
                      </Button>
                      <Button
                        variant="secondary"
                        className="text-sm"
                        aria-label={t(published ? "articles.unpublishFor" : "articles.publishFor", { title })}
                        onClick={() =>
                          setChanged((current) => ({ ...current, [id]: published ? "UNPUBLISHED" : "PUBLISHED" }))
                        }
                      >
                        {t(published ? "articles.unpublish" : "articles.publish")}
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Card aria-labelledby="article-preview" aria-live="polite">
        <h2 id="article-preview" className="text-lg font-bold text-accent">
          {t("website.preview")}
        </h2>
        {preview ? (
          <article lang={preview.language} dir={directionOf(preview.language)} className="flex max-w-2xl flex-col gap-3">
            <h3 className="text-2xl font-bold text-accent">{preview.title}</h3>
            <p className="text-sm text-muted">
              <bdi>{preview.author}</bdi>
            </p>
            {preview.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </article>
        ) : (
          <p className="text-muted">{t("articles.previewEmpty")}</p>
        )}
      </Card>
      <p className="text-sm text-muted">{t("articles.safeNote")}</p>
    </MockupPage>
  );
}
