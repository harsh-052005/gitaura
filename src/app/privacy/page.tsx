export default function Page() {
  return (
    <div className="prose">
      <h2>Privacy</h2>Searches reach our host and GitHub. The server reuses
      anonymous results for an hour and authenticated results for 15 minutes.
      During rate limits it can show reports up to 24 hours old. Locally enabled
      public snapshots refresh on successful anonymous searches and remain on
      disk until deleted. Hosting logs may retain requested URLs. Your theme,
      history, favorites and checklist stay in local storage. Clear recent
      searches with Ctrl or Cmd + K, or delete site data to remove all
      preferences. Avatars load from GitHub. Shared links reveal usernames.
    </div>
  );
}
