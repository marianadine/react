import './App.css'
import { Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Inventory from './components/Inventory';
import Orders from './components/Orders';
import Header from "./components/Header";

function App() {
  return (
    <>
      <Header /> 

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/orders" element={<Orders />} />
        </Routes>
      </main>
    </>
  )
}

export default App