import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import './App.css';
import { uploadResumeAndDescription } from './analyzeService';

function App() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [responseText, setResponseText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (event) => {
    setResumeFile(event.target.files?.[0] || null);
  };

  const handleJobDescriptionChange = (event) => {
    setJobDescription(event.target.value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setResponseText('');

    if (!resumeFile) {
      setError('Please select a PDF resume file.');
      return;
    }

    if (!jobDescription.trim()) {
      setError('Please add a job description before submitting.');
      return;
    }

    setLoading(true);

    try {
      const result = await uploadResumeAndDescription(resumeFile, jobDescription.trim());
      setResponseText(result);
    } catch (uploadError) {
      console.error(uploadError);
      setError(uploadError.message || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <div className="app-shell">
        <section className="hero">
          <h1>Resume Skill Gap Analyzer</h1>
          <p>
            Upload your resume PDF and paste the job description. The service will analyze the
            content and return a formatted skill gap summary.
          </p>
        </section>

        <form className="upload-form" onSubmit={handleSubmit}>
          <label className="field-label">
            Resume PDF
            <input type="file" accept=".pdf" onChange={handleFileChange} />
          </label>

          {resumeFile ? (
            <div className="file-meta">Selected file: {resumeFile.name}</div>
          ) : (
            <div className="file-meta file-meta-empty">No file selected.</div>
          )}

          <label className="field-label">
            Job Description
            <textarea
              value={jobDescription}
              onChange={handleJobDescriptionChange}
              placeholder="Paste the job description here..."
              rows={10}
            />
          </label>

          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? 'Analyzing...' : 'Analyze Skill Gap'}
          </button>

          {error && <div className="error-message">{error}</div>}
        </form>

        <section className="result-panel">
          <h2>Analysis Result</h2>
          {loading && <div className="loading">Waiting for response...</div>}
          {!loading && !responseText && (
            <p className="empty-state">Your analysis will appear here after submitting the resume and job description.</p>
          )}
          {responseText && (
            <div className="result-markdown">
              <ReactMarkdown>{responseText}</ReactMarkdown>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
