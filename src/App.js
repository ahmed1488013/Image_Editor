import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import EditorWorkspace from './components/EditorWorkspace';

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'editor'
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [projects, setProjects] = useState([]);

  // Load saved projects from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('pixelcraft_projects');
    if (saved) {
      try {
        setProjects(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load projects', e);
      }
    }
  }, []);

  const handleStartEditing = (template = null) => {
    setSelectedTemplate(template);
    setView('editor');
  };

  const handleSaveProject = (project) => {
    const updated = [project, ...projects.filter(p => p.id !== project.id)].slice(0, 8);
    setProjects(updated);
    localStorage.setItem('pixelcraft_projects', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased overflow-x-hidden">
      {view === 'landing' ? (
        <LandingPage 
          onStart={handleStartEditing} 
          projects={projects}
          onSelectProject={(proj) => handleStartEditing({ isProject: true, data: proj })}
        />
      ) : (
        <EditorWorkspace 
          template={selectedTemplate} 
          onBackToLanding={() => setView('landing')} 
          onSaveProject={handleSaveProject}
        />
      )}
    </div>
  );
}