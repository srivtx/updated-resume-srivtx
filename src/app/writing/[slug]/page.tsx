import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { essays, formatDate, getEssay, readingTime } from "@/lib/writing";
import { SubPageShell } from "@/components/SubPageShell";
import { EssayFigure } from "@/components/essay/Figures";
import { InkSwitch } from "@/components/essay/InkSwitch";
import { ReadingLine } from "@/components/essay/ReadingLine";
import { StanzaWatch } from "@/components/essay/StanzaWatch";
import { WaveHero } from "@/components/essay/WaveHero";
import { PullScrub } from "@/components/essay/PullScrub";
import { WaveCoda } from "@/components/essay/WaveCoda";
import { WaveLine } from "@/components/essay/WaveLine";
import { DuskFall } from "@/components/essay/DuskFall";
import { reading } from "../fonts";
import { pageMeta, JsonLd, essayLd } from "@/lib/seo";

export function generateStaticParams() {
  return essays.map((e) => ({ slug: e.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const e = getEssay(params.slug);
  if (!e) return {};
  const m = pageMeta(`/writing/${e.slug}`, e.title, e.dek, "article");
  return { ...m, openGraph: { ...m.openGraph, type: "article", publishedTime: e.date, authors: ["Sribatsha Dash"] } };
}

// ==phrase== → the author's own highlight, drawn in as a soft underline
function Text({ text }: { text: string }) {
  const parts = text.split(/==(.+?)==/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <mark key={i} className="essay-mark">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

// a word the author stretched ("itttt", "wellllll") breathes out once as
// it is read: any run of three or more of the same letter, and within it
// the run itself, which parts the furthest
function Verse({ text }: { text: string }) {
  const parts = text.split(/(\S*([a-z])\2{2,}\S*)/gi);
  const out: ReactNode[] = [];
  for (let i = 0; i < parts.length; i++) {
    if (i % 3 === 0) out.push(parts[i]);
    else if (i % 3 === 1) {
      const m = parts[i].match(/^(.*?)(([a-z])\3{2,})(.*)$/i);
      out.push(
        <span key={i} className="essay-stretch">
          {m ? (
            <>
              {m[1]}
              <span className="essay-run">{m[2]}</span>
              {m[4]}
            </>
          ) : (
            parts[i]
          )}
        </span>,
      );
    }
  }
  return <>{out}</>;
}

// a pull quote as words, so a staged essay can light them one by one
function Pull({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i} className="pw">
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

export default function EssayPage({ params }: { params: { slug: string } }) {
  const e = getEssay(params.slug);
  if (!e) notFound();
  let fig = 0;

  return (
    <SubPageShell>
      <JsonLd data={essayLd(e)} />
      <article
        className={`${reading.variable} essay`}
        data-ink={e.ink ?? "rose"}
        data-motion="once"
        data-stage={e.stage ? "" : undefined}
      >
        {e.stage ? <WaveLine /> : <ReadingLine />}
        {e.stage && <DuskFall />}
        <header className="pt-2 sm:pt-4 pb-8 sm:pb-10 border-b border-neutral-200 dark:border-neutral-800">
          {e.stage && <WaveHero />}
          <p className="font-mono text-[11px] text-black/55 dark:text-white/50">
            <Link href="/writing" className="hover:text-black dark:hover:text-white transition-colors">
              writing
            </Link>
            <span className="mx-2 text-black/20 dark:text-white/20">/</span>
            {e.topic}
            <span className="mx-2 text-black/20 dark:text-white/20">·</span>
            <time dateTime={e.date}>{formatDate(e.date)}</time>
            <span className="mx-2 text-black/20 dark:text-white/20">·</span>
            {readingTime(e)}
          </p>
          <h1 className="essay-title mt-5 font-serif text-[36px] sm:text-[46px] leading-[1.04] tracking-[-0.01em] text-neutral-900 dark:text-neutral-50">
            {e.title}
          </h1>
          <p className="mt-4 font-reading italic text-[18px] sm:text-[21px] leading-snug text-neutral-500 dark:text-neutral-400 max-w-[34em]">
            {e.dek}
          </p>
        </header>

        <div className="essay-body pt-8 sm:pt-10">
          {e.blocks.map((b, i) =>
            b.kind === "p" ? (
              <p key={i}>
                <Text text={b.text} />
              </p>
            ) : b.kind === "verse" ? (
              <p key={i} className="essay-verse">
                {b.lines.map((line, j) => (
                  <span key={j} className="essay-verse-line">
                    <Verse text={line} />
                  </span>
                ))}
              </p>
            ) : b.kind === "pull" ? (
              <blockquote key={i} className="essay-pull" aria-hidden>
                {e.stage ? <Pull text={b.text} /> : b.text}
              </blockquote>
            ) : (
              <EssayFigure key={i} id={b.id} n={++fig} />
            ),
          )}

          {e.signature && <p className="essay-signature">{e.signature}</p>}
          {e.stage && <WaveCoda />}
        </div>

        <footer className="mt-12 pt-5 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 font-mono text-[11px] text-black/55 dark:text-white/50">
          <Link href="/writing" className="hover:text-black dark:hover:text-white transition-colors">
            ← all writing
          </Link>
          {e.original && (
            <a href={e.original} target="_blank" rel="noopener noreferrer" className="hover:text-black dark:hover:text-white transition-colors">
              first written on notion ↗
            </a>
          )}
        </footer>
        <InkSwitch />
        <StanzaWatch />
        {e.stage && <PullScrub />}
      </article>
    </SubPageShell>
  );
}
