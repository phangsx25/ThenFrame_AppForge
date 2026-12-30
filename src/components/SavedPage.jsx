import { Footer, Icon, ShareButton } from "./UI";
import { Header } from "./Layout";
import { toggleSavedAlbum, useSavedAlbums } from "../lib/savedAlbums";
import { useSavedAlbumDetails, useSharedAlbums } from "../lib/useSavedAlbumDetails";
import { sharedIds, sharedListLink } from "../lib/share";

// Saved albums (♡): the visitor reviews, removes or books with the albums they
// saved while browsing. Kept in this browser only; no account needed.
export default function SavedPage({ client, auth }) {
  const saved = useSavedAlbums();
  const { albums, loading } = useSavedAlbumDetails(client, saved);
  return (
    <>
      <Header auth={auth} />
      <main id="main-content" className="tf-saved page-width">
        <span className="tf-eyebrow">Your shortlist</span>
        <h1>Saved albums</h1>
        <div className="tf-saved-head">
          <p className="tf-saved-intro">
            The styles you love, kept on this device. Book your date with them
            and the studio will see exactly what you have in mind.
          </p>
          {!loading && albums.length > 0 && (
            <ShareButton
              label="Share my list"
              title="Our ThenFrame favourites"
              text="The ThenFrame albums we love:"
              url={() => sharedListLink(albums.map((a) => a.id))}
            />
          )}
        </div>
        {loading ? (
          <p role="status">Gathering your saved albums…</p>
        ) : !albums.length ? (
          <div className="tf-saved-empty">
            <Icon name="heart" size={28} />
            <p>You haven’t saved any albums yet.</p>
            <a className="tf-pill" href="#/portfolio">
              Explore the portfolio
            </a>
          </div>
        ) : (
          <>
            <div className="ref-albums-grid tf-saved-grid">
              {albums.map((album) => (
                <article key={album.id} className="ref-album">
                  <a className="ref-album-cover" href={`#/portfolio/${album.id}`}>
                    {album.cover ? (
                      <img src={album.cover} alt={album.title} loading="lazy" />
                    ) : (
                      <Icon name="photo" size={22} />
                    )}
                  </a>
                  <span className="ref-album-title">{album.title}</span>
                  <span className="ref-album-type">{album.style}</span>
                  <div className="tf-saved-actions">
                    <a href={`#/portfolio/${album.id}`}>View album</a>
                    <button type="button" onClick={() => toggleSavedAlbum(album)}>
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <div className="tf-saved-book">
              <a className="tf-pill" href="#/contact/saved">
                Book your date with these
              </a>
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}

// US16: a saved list shared by link. Opens for anyone, with no login; an
// album that is no longer public is listed as no longer available.
export function SharedListPage({ client, auth, route }) {
  const ids = sharedIds(route);
  const { albums, missing, loading, error } = useSharedAlbums(client, ids);
  const saved = useSavedAlbums();
  return (
    <>
      <Header auth={auth} />
      <main id="main-content" className="tf-saved page-width">
        <span className="tf-eyebrow">Shared with you</span>
        <h1>Albums we love</h1>
        <p className="tf-saved-intro">
          A couple shared these ThenFrame albums with you. Open any album to see
          every photo, no login needed.
        </p>
        {loading ? (
          <p role="status">Opening the shared albums…</p>
        ) : error ? (
          <p className="tf-shared-note">These albums can’t be loaded right now. Please try again later.</p>
        ) : !albums.length ? (
          <div className="tf-saved-empty">
            <Icon name="photo" size={28} />
            <p>
              {ids.length
                ? "These albums are no longer available."
                : "This link doesn’t contain any albums."}
            </p>
            <a className="tf-pill" href="#/portfolio">
              Explore the portfolio
            </a>
          </div>
        ) : (
          <>
            <div className="ref-albums-grid tf-saved-grid">
              {albums.map((album) => {
                const isSaved = saved.some((a) => a.id === album.id);
                return (
                  <article key={album.id} className="ref-album">
                    <a className="ref-album-cover" href={`#/portfolio/${album.id}`}>
                      {album.cover ? (
                        <img src={album.cover} alt={album.title} loading="lazy" />
                      ) : (
                        <Icon name="photo" size={22} />
                      )}
                    </a>
                    <span className="ref-album-title">{album.title}</span>
                    <span className="ref-album-type">{album.style}</span>
                    <div className="tf-saved-actions">
                      <a href={`#/portfolio/${album.id}`}>View album</a>
                      <button type="button" aria-pressed={isSaved} onClick={() => toggleSavedAlbum(album)}>
                        {isSaved ? "Saved" : "Save"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
            {missing.length > 0 && (
              <p className="tf-shared-note">
                {missing.length === 1
                  ? "1 album in this list is no longer available."
                  : `${missing.length} albums in this list are no longer available.`}
              </p>
            )}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
