import { BrowserRouter as Router } from 'react-router-dom';
import { AppRoutes } from './routes';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
        <AppRoutes />
      </div>
    </Router>
  );
}

export default App;
