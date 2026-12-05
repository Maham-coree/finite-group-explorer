import { useMemo, useState } from "react";
import { ExternalLink, Play, Search, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { resourceTopics, videos } from "../content/resources";

export default function VideoLibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTopic = searchParams.get("topic") ?? "all";
  const [search, setSearch] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);

  const visibleVideos = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return videos.filter((video) => {
      const matchesTopic = selectedTopic === "all" || video.topic === selectedTopic;
      const topicLabel = resourceTopics.find((topic) => topic.id === video.topic)?.label ?? "";
      const matchesSearch = !query || `${video.title} ${video.channel} ${topicLabel}`.toLocaleLowerCase().includes(query);
      return matchesTopic && matchesSearch;
    });
  }, [search, selectedTopic]);

  function chooseTopic(value: string) {
    setSearchParams(value === "all" ? {} : { topic: value });
    setPlayingId(null);
  }

  return (
    <main className="resource-page content-section">
      <header className="resource-page-heading">
        <div className="section-kicker">Watch and learn</div>
        <h1>Video Learning Library</h1>
        <p>Browse selected lectures and explanations by group theory topic. Open a player here or watch directly on YouTube.</p>
      </header>

      <section className="resource-controls" aria-label="Filter videos">
        <label className="resource-search">
          <Search size={17} aria-hidden="true" />
          <span className="visually-hidden">Search videos</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search videos or channels" type="search" />
        </label>
        <label className="resource-topic-select">
          <span>Topic</span>
          <select value={selectedTopic} onChange={(event) => chooseTopic(event.target.value)}>
            <option value="all">All topics</option>
            {resourceTopics.map((topic) => <option key={topic.id} value={topic.id}>{topic.label}</option>)}
          </select>
        </label>
      </section>

      {visibleVideos.length ? (
        <section className="video-card-grid" aria-label="Videos">
          {visibleVideos.map((video) => {
            const topicLabel = resourceTopics.find((topic) => topic.id === video.topic)?.label ?? "";
            const isPlaying = playingId === video.id;
            return (
              <article className="video-card" key={video.id}>
                {isPlaying ? (
                  <div className="video-player-wrap">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${video.videoId}`}
                      title={video.title}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                    <p className="video-fallback">If playback is blocked or the video is unavailable, <a href={`https://www.youtube.com/watch?v=${video.videoId}`} target="_blank" rel="noreferrer">watch it on YouTube</a>.</p>
                  </div>
                ) : (
                  <div className="video-card-cover">
                    <span className="video-topic-tag">{topicLabel}</span>
                    <button className="video-play-button" type="button" onClick={() => setPlayingId(video.id)} aria-label={`Play ${video.title} inline`}>
                      <Play size={19} fill="currentColor" />
                      <span>Play here</span>
                    </button>
                  </div>
                )}
                <div className="video-card-content">
                  <h2>{video.title}</h2>
                  <p><a href={video.channelUrl} target="_blank" rel="noreferrer">{video.channel}</a><span aria-hidden="true"> · </span><span>{video.duration}</span></p>
                  <div className="video-card-actions">
                    <a href={`https://www.youtube.com/watch?v=${video.videoId}`} target="_blank" rel="noreferrer">
                      Watch on YouTube <ExternalLink size={14} />
                    </a>
                    {isPlaying && <button type="button" onClick={() => setPlayingId(null)}><X size={14} /> Close player</button>}
                    <Link to={`/resources?topic=${video.topic}`}>Related resources</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="resource-empty" role="status">
          <h2>No videos match those filters</h2>
          <p>Try a different search or show videos for all topics.</p>
          <button className="secondary" type="button" onClick={() => { setSearch(""); chooseTopic("all"); }}>Clear filters</button>
        </div>
      )}
      <p className="resource-source-note">Titles, channels, and video durations are based on YouTube metadata. Player availability can vary by video and browser; direct links are provided as a fallback.</p>
    </main>
  );
}
