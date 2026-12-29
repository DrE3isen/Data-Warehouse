import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import Landing from './pages/Landing'
import { Algorithms, Operations } from './pages/Select'
import Workspace from './pages/Workspace'
import Compare from './pages/Compare'
import Layout from './components/Layout'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user"><HashRouter><Routes>
    <Route path="/" element={<Landing />} />
    <Route element={<Layout />}>
      <Route path="/algorithms" element={<Algorithms />} />
      <Route path="/compare" element={<Compare />} />
      <Route path="/app/:algo" element={<Operations />} />
      <Route path="/app/:algo/:op" element={<Workspace />} />
    </Route>
    <Route path="*" element={<Navigate to="/" />} />
  </Routes></HashRouter></MotionConfig>
)
