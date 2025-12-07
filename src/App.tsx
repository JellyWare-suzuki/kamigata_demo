import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import RecordDetail from './pages/RecordDetail';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/record/:id" element={<RecordDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
