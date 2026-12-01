import { Footer, Icon } from "./UI";
import { Header } from "./Layout";
import { toggleSavedAlbum, useSavedAlbums } from "../lib/savedAlbums";
import { useSavedAlbumDetails } from "../lib/useSavedAlbumDetails";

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
        <p className="tf-saved-intro">
          The styles you love, kept on this device. Book your date with them
          and the studio will see exactly what you have in mind.
        </p>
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
