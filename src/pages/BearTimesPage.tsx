import { useState } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { PageHero, SubpageLayout } from '../components/SubpageLayout';
import { ChatPlayer } from '../components/ChatPlayer';
import { ImageLightbox } from '../components/ImageLightbox';
import { BIRTHDAY_STORY_ID, CHAT_STORIES } from '../data/chatStories';
import { BUILDING_MAP } from '../data/buildings';
import { BIRTHDAY_RECORD, NEWSPAPER, QUOTE_STRIP } from '../data/records';
import { useGame } from '../game/GameContext';

type ArchiveTab = string;

export function BearTimesPage({
  onBack,
  onOpenCollection,
}: {
  onBack: () => void;
  onOpenCollection: () => void;
}) {
  const { collect, collected } = useGame();
  const building = BUILDING_MAP['bear-times'];
  const [activeTab, setActiveTab] = useState<ArchiveTab>(CHAT_STORIES[0].id);
  const [birthdayLightbox, setBirthdayLightbox] = useState(false);

  const activeStory = CHAT_STORIES.find((story) => story.id === activeTab) ?? null;
  const isBirthday = activeTab === BIRTHDAY_STORY_ID;
  const headlineCollected = collected.includes('headline-3000');

  return (
    <SubpageLayout
      theme="news"
      size="wide"
      onBack={onBack}
      onOpenCollection={onOpenCollection}
      seed={606}
    >
      <div className="subpage__column">
        <PageHero
          number={building.number}
          kicker="THE BEAR TIMES"
          title={building.name}
          tagline={building.pageIntro}
          art={building.image}
        />

        <article className="newspaper paper-panel" aria-labelledby="newspaper-masthead">
          <header className="newspaper__masthead">
            <div className="newspaper__meta">
              <span>{NEWSPAPER.volume}</span>
              <span>{NEWSPAPER.edition}</span>
              <span>{NEWSPAPER.dateLine}</span>
            </div>
            <h2 id="newspaper-masthead">{NEWSPAPER.masthead}</h2>
            <div className="newspaper__rule" aria-hidden="true" />
            <p className="newspaper__edition">
              <span>熊熊新闻社 · 两周年纪念特刊</span>
              <span>DEC 25, 2026</span>
            </p>
          </header>

          <div className="newspaper__headline">
            <span className="newspaper__stamp" aria-hidden="true">
              {NEWSPAPER.stamp}
            </span>
            <p className="pixel-kicker">互联网著名事件 · INTERNET FAMOUS EVENT</p>
            <h3>{NEWSPAPER.headline}</h3>
            <p className="newspaper__dek">{NEWSPAPER.dek}</p>
          </div>

          <div className="newspaper__body">
            <div className="newspaper__col">
              <p className="newspaper__dropcap">
                {NEWSPAPER.columns[0].body}
              </p>
              <h4>{NEWSPAPER.columns[1].heading}</h4>
              <p>{NEWSPAPER.columns[1].body}</p>
              <blockquote className="newspaper__pullquote">
                「{NEWSPAPER.pullQuote}」
                <cite>—— {NEWSPAPER.pullQuoteSource}</cite>
              </blockquote>
            </div>

            <figure className="newspaper__photo">
              <img
                src={ASSETS.screenshots.firstMeetPost}
                alt="相识第一年：好朋熊千里迢迢来见熊"
                loading="lazy"
                decoding="async"
              />
              <figcaption>{NEWSPAPER.pullQuote}</figcaption>
            </figure>

            <aside className="newspaper__sidebar">
              <p className="pixel-kicker">BEAR SAYS</p>
              <h4>熊言熊语</h4>
              {QUOTE_STRIP.map((quote) => (
                <blockquote key={quote.source} className="newspaper__mini-quote">
                  「{quote.text}」
                  <cite>{quote.source}</cite>
                </blockquote>
              ))}
            </aside>
          </div>

          <footer className="newspaper__foot">
            <p>
              把这份头版剪下来，收进纪念册。它会成为最后一封信的星星钥匙的一部分。
            </p>
            <button
              type="button"
              className={`px-btn newspaper__clip-btn ${headlineCollected ? 'is-collected' : 'px-btn--primary'}`}
              onClick={() => collect('headline-3000')}
              disabled={headlineCollected}
              data-testid="clip-headline"
            >
              {headlineCollected ? '已收进纪念册 ✓' : '剪下这份头条 ✂'}
            </button>
          </footer>
        </article>

        <section className="paper-panel news-archive" aria-labelledby="archive-title">
          <header className="news-archive__head">
            <div>
              <p className="pixel-kicker">REAL CHAT ARCHIVE</p>
              <h2 id="archive-title">聊天档案</h2>
            </div>
            <p>
              下面的对话，是两只熊留在聊天里的原话。轻点对话区，好朋熊会说下一句；
              也可以点「原始记录」，看看当时的画面。
            </p>
          </header>

          <div className="archive-tabs" role="tablist" aria-label="选择聊天档案">
            {CHAT_STORIES.map((story) => {
              const active = activeTab === story.id;
              return (
                <button
                  key={story.id}
                  type="button"
                  role="tab"
                  id={`tab-${story.id}`}
                  aria-selected={active}
                  aria-controls={`panel-${story.id}`}
                  tabIndex={active ? 0 : -1}
                  className={`archive-tab ${active ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(story.id)}
                  data-testid={`archive-tab-${story.id}`}
                >
                  <span>{story.tab}</span>
                  <small>{story.originals.length} 张原图</small>
                </button>
              );
            })}
            <button
              type="button"
              role="tab"
              id={`tab-${BIRTHDAY_STORY_ID}`}
              aria-selected={isBirthday}
              aria-controls={`panel-${BIRTHDAY_STORY_ID}`}
              tabIndex={isBirthday ? 0 : -1}
              className={`archive-tab ${isBirthday ? 'is-active' : ''}`}
              onClick={() => setActiveTab(BIRTHDAY_STORY_ID)}
              data-testid="archive-tab-birthday"
            >
              <span>21 岁生日</span>
              <small>1 张原图</small>
            </button>
          </div>

          <div
            className="archive-panel"
            role="tabpanel"
            id={`panel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
          >
            {activeStory && <ChatPlayer key={activeStory.id} story={activeStory} />}

            {isBirthday && (
              <article className="birthday-record">
                <div className="birthday-record__copy">
                  <p className="pixel-kicker">REAL RECORD · 21</p>
                  <h3>{BIRTHDAY_RECORD.title}</h3>
                  {BIRTHDAY_RECORD.caption.map((line, index) => (
                    <p
                      key={index}
                      className={index < 2 ? 'birthday-record__lead' : 'birthday-record__line'}
                    >
                      {line}
                    </p>
                  ))}
                  <button
                    type="button"
                    className="chat-origin-btn"
                    onClick={() => setBirthdayLightbox(true)}
                    data-testid="birthday-original"
                  >
                    <span aria-hidden="true">▣</span> 查看照片
                  </button>
                </div>
                <figure className="birthday-record__figure">
                  <img
                    src={BIRTHDAY_RECORD.image}
                    alt={BIRTHDAY_RECORD.imageAlt}
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
              </article>
            )}
          </div>
        </section>
      </div>

      <ImageLightbox
        open={birthdayLightbox}
        onClose={() => setBirthdayLightbox(false)}
        title={BIRTHDAY_RECORD.title}
        images={[
          {
            src: BIRTHDAY_RECORD.image,
            caption: '我的 21 岁生日礼物来自好朋熊',
          },
        ]}
      />
    </SubpageLayout>
  );
}
