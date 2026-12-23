import Terminal from './components/Terminal';

export default function App() {
  return (
    <main className="page">
      <Terminal />
      <footer className="page__footer">© {new Date().getFullYear()} Ideneal · built with React</footer>
    </main>
  );
}
