export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto max-w-3xl space-y-2 px-4 py-6 text-sm text-muted-foreground">
        <p>
          Free, no ads, no account. Your progress stays on this device. Made by{" "}
          <a className="link" href="https://miaggy.com">miaggy.com</a>;{" "}
          <a className="link" href="https://github.com/AUAggy/SpotTheFallacy">source on GitHub</a>.
        </p>
        <p>
          Think an answer is wrong? Argue with me:{" "}
          <a className="link" href="mailto:hello+spotthefallacy@miaggy.com">hello+spotthefallacy@miaggy.com</a>
        </p>
      </div>
    </footer>
  );
}
