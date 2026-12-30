import { useCallback, useEffect, useState } from "react";
import { t } from "./lib/i18n";
import { initialAuthCallback, supabase } from "./lib/supabase";
import { readAuthCallback } from "./lib/authCallback";
import { setEnglishOnly, useLang } from "./lib/i18n";
import { useAuth } from "./hooks/useAuth";
import AuthPage from "./components/AuthPage";
import PasswordPage from "./components/PasswordPage";
import AccountSettings from "./components/AccountSettings";
import AdminSetup from "./components/AdminSetup";
import AdminDashboard from "./components/AdminDashboard";
import { Home, PackagesPage, PortfolioPage } from "./components/PublicPages";
import { ContactPage } from "./components/ContactPage";
import { HeritagePage } from "./components/HeritagePage";
import { HeritageAdminPage } from "./components/HeritageAdminPage";
import BookingPage from "./components/BookingPage";
import SavedPage, { SharedListPage } from "./components/SavedPage";
import { ReviewFormPage, ReviewsPage } from "./components/ReviewsPage";
import ReviewsAdminPage from "./components/ReviewsAdminPage";
import ReportsPage from "./components/ReportsPage";
import ChatAssistant from "./components/ChatAssistant";
import { Header, Workspace } from "./components/Layout";
import { Notice } from "./components/UI";
import "./App.css";
import "./naq-theme.css";

// Public placeholder for features planned after the current sprint.
function ComingSoon({ auth, eyebrow, action, children }) {
  return (
    <>
      <Header auth={auth} />
      <main id="main-content" className="page-width route-message">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{t("Coming soon.")}</h1>
        <p>{children}</p>
        <a className="primary" href={action[0]}>
          {action[1]}
        </a>
      </main>
    </>
  );
}
function routeFromHash() {
  const hash = window.location.hash;
  const callback = readAuthCallback(window.location);
  if (callback.route) return callback.route;
  return (hash.slice(1) || "/").split("#")[0];
}
export default function App({ client = supabase }) {
  const [callback, setCallback] = useState(() => {
    const current = readAuthCallback(window.location);
    return current.route ? current : client === supabase ? initialAuthCallback : current;
  });
  // Re-render every page when the visitor switches EN / BM (US14).
  useLang();
  const [route, setRoute] = useState(() => callback.route || routeFromHash());
  const handlePasswordRecovery = useCallback(() => {
    // This event fires after the SDK has consumed the tokens. Persist a clean
    // route so refreshes and Site URL fallbacks still show the password form.
    const url = new URL(window.location.href);
    url.searchParams.set("auth", "password");
    url.hash = "/password";
    window.history.replaceState(window.history.state, "", url);
    setCallback({ route: "/password", error: "" });
    setRoute("/password");
  }, []);
  const auth = useAuth(client, handlePasswordRecovery);
  useEffect(() => {
    function change() {
      setRoute(routeFromHash());
      const target = window.location.hash.split("#")[2];
      requestAnimationFrame(() => {
        if (target) document.getElementById(target)?.scrollIntoView();
        else window.scrollTo(0, 0);
      });
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    const target = window.location.hash.split("#")[2];
    if (target) document.getElementById(target)?.scrollIntoView();
  }, [route]);
  // Admin pages are English only; the EN / BM switch is for the public site.
  setEnglishOnly(!isPublicRoute(route));
  let page;
  if (
    ["/admin", "/account", "/admin/heritage", "/admin/reviews", "/admin/reports", "/booking"].includes(route)
  ) {
    if (!client)
      page = (
        <main className="page-width route-message">
          <h1>{t("A little connection is needed.")}</h1>
          <Notice error>{t("Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the environment, then restart or rebuild the app.")}</Notice>
          <a href="#/">{t("Return home")}</a>
        </main>
      );
    else if (auth.loading)
      page = (
        <main className="page-width route-message" role="status">{t("Checking your account…")}</main>
      );
    else if (!auth.session)
      page = (
        <main className="page-width route-message">
          <h1>{t("Your space, securely kept.")}</h1>
          <p>{t("Please log in to continue.")}</p>
          <a className="primary" href="#/admin/login">{t("Go to login")}</a>
        </main>
      );
    else if (auth.error || !auth.profile)
      page = (
        <main className="page-width route-message">
          <h1>{t("We couldn’t verify your profile.")}</h1>
          <Notice error>
            {auth.error || t("Contact the studio owner for help.")}
          </Notice>
          <a href="#/admin/login">{t("Return to login")}</a>
          <button
            className="button-outline"
            onClick={() => void auth.logout().catch(() => {})}
          >{t("Sign out")}</button>
        </main>
      );
    else if (!auth.isAdmin)
      page = (
        <main className="page-width route-message">
          <h1>{t("Studio access only.")}</h1>
          <p>{t("This website does not have customer accounts. Browse the portfolio or send a booking enquiry without logging in.")}</p>
          <button
            className="primary"
            onClick={() =>
              void auth
                .logout()
                .then(() => {
                  window.location.hash = "/";
                })
                .catch(() => {})
            }
          >{t("Sign out")}</button>
        </main>
      );
    else
      page =
        ["/admin/heritage", "/admin/reviews", "/admin/reports", "/booking"].includes(route) ? (
          <Workspace
            auth={auth}
            admin
            active={ADMIN_PAGES[route]}
            onSection={(section) => {
              // Open the admin page on the section chosen in the sidebar.
              sessionStorage.setItem("tf-admin-section", section);
              window.location.hash = "/admin";
            }}
          >
            <div className="dashboard-heading">
              <h1>{ADMIN_PAGES[route]}</h1>
            </div>
            {route === "/booking" ? (
              <BookingPage client={client} />
            ) : route === "/admin/reviews" ? (
              <ReviewsAdminPage client={client} />
            ) : route === "/admin/reports" ? (
              <ReportsPage client={client} />
            ) : (
              <HeritageAdminPage client={client} />
            )}
          </Workspace>
        ) : route === "/account" ? (
          <AccountSettings client={client} auth={auth} />
        ) : (
          <AdminDashboard
            key={auth.session.user.id}
            client={client}
            auth={auth}
          />
        );
  } else if (["/login", "/admin/login", "/reset"].includes(route))
    page = (
      <AuthPage
        key={route}
        client={client}
        auth={auth}
        mode={route === "/reset" ? "reset" : "admin"}
      />
    );
  else if (route === "/admin/setup") page = <AdminSetup />;
  else if (route === "/password")
    page = <PasswordPage client={client} auth={auth}
      linkError={readAuthCallback(window.location).error || callback.error} />;
  else if (route === "/portfolio" || route.startsWith("/portfolio/"))
    page = (
      <PortfolioPage
        key={route}
        client={client}
        auth={auth}
        selectedId={route.split("/")[2] || null}
      />
    );
  else if (route === "/") page = <Home client={client} auth={auth} />;
  else if (route === "/packages") page = <PackagesPage auth={auth} />;
  else if (route === "/heritage") page = <HeritagePage client={client} auth={auth} />;
  else if (route === "/saved") page = <SavedPage client={client} auth={auth} />;
  else if (route.startsWith("/shared/") || route === "/shared")
    page = <SharedListPage key={route} client={client} auth={auth} route={route} />;
  else if (route === "/reviews") page = <ReviewsPage client={client} auth={auth} />;
  else if (route === "/review" || route.startsWith("/review/"))
    page = <ReviewFormPage key={route} client={client} auth={auth} token={route.split("/")[2] || ""} />;
  else if (route === "/contact" || route.startsWith("/contact/"))
    page = (
      <ContactPage
        key={route}
        client={client}
        auth={auth}
        preselectId={route.split("/")[2] || null}
      />
    );
  else if (route === "/enquire")
    page = (
      <ComingSoon auth={auth} eyebrow="BOOK YOUR DATE"
        action={["#/portfolio", "Explore the portfolio"]}>{t("Online booking enquiries are still in development. Please check back soon.")}</ComingSoon>
    );
  else
    page = (
      <>
        <Header auth={auth} />
        <main className="page-width route-message">
          <h1>{t("This story isn’t here.")}</h1>
          <a className="primary" href="#/">{t("Return home")}</a>
        </main>
      </>
    );
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("main-content");
          main?.setAttribute("tabindex", "-1");
          main?.focus();
        }}
      >{t("Skip to content")}</a>
      {page}
      {isPublicRoute(route) && <ChatAssistant client={client} />}
    </>
  );
}

// Pages for visitors, where the chat button is shown.
const ADMIN_PAGES = { "/booking": "Booking", "/admin/heritage": "Heritage", "/admin/reviews": "Reviews", "/admin/reports": "Reports" };

function isPublicRoute(route) {
  return (
    ["/", "/packages", "/saved", "/portfolio", "/contact", "/heritage", "/reviews", "/review"].includes(route) ||
    route.startsWith("/review/") ||
    route === "/shared" ||
    route.startsWith("/shared/") ||
    route.startsWith("/portfolio/") ||
    route.startsWith("/contact/")
  );
}
