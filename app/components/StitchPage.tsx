type StitchPageProps = { src: string; title: string };

export default function StitchPage({ src, title }: StitchPageProps) {
  return (
    <main style={{ width: "100%", minHeight: "100vh", margin: 0, padding: 0 }}>
      <iframe
        src={src}
        title={title}
        style={{ display: "block", width: "100%", height: "100vh", minHeight: "100vh", border: 0, background: "#f7f5f0" }}
      />
    </main>
  );
}
