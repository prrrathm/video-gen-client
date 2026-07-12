import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { httpClient } from "~/api/client";
import type { Route } from "./+types/job";

export function meta() {
  return [{ title: "Job - Video Gen" }];
}

interface Job {
  id: string;
  user_id: string;
  prompt: string;
  status: string;
  output_url?: string;
  error?: string;
  created_at: string;
  updated_at: string;
}

export default function Job({}: Route.ComponentProps) {
  const { id } = useParams();
  const n = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchJob() {
    if (!id) return;
    try {
      setJob(await httpClient.get<Job>(`/api/v1/video-gen/jobs/${id}`));
    } catch (x) {
      setError(x instanceof Error ? x.message : "Failed to load job");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchJob(); }, [id]);

  // Poll if job is pending or processing
  useEffect(() => {
    if (!job || (job.status !== "pending" && job.status !== "processing")) return;
    const interval = setInterval(async () => {
      try {
        const updated = await httpClient.get<Job>(`/api/v1/video-gen/jobs/${id}`);
        setJob(updated);
        if (updated.status !== "pending" && updated.status !== "processing") {
          clearInterval(interval);
        }
      } catch {}
    }, 3000);
    return () => clearInterval(interval);
  }, [job?.status, id]);

  async function cancelJob() {
    if (!id) return;
    try {
      await httpClient.post(`/api/v1/video-gen/jobs/${id}/cancel`);
      fetchJob();
    } catch {}
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><p className="text-gray-500">Loading...</p></div>;
  }

  if (error) {
    return <div className="min-h-screen flex items-center justify-center"><p className="text-red-600">{error}</p></div>;
  }

  if (!job) {
    return <div className="min-h-screen flex items-center justify-center"><p className="text-gray-500">Job not found</p></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <button onClick={() => n("/")} className="text-blue-600 hover:underline mb-6 block">&larr; Back</button>
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-6 space-y-4">
        <h1 className="text-xl font-bold">Job Details</h1>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">ID</span><p className="font-mono">{job.id}</p></div>
          <div><span className="text-gray-500">Status</span><p>{job.status}</p></div>
          <div><span className="text-gray-500">Created</span><p>{new Date(job.created_at).toLocaleString()}</p></div>
          <div><span className="text-gray-500">Updated</span><p>{new Date(job.updated_at).toLocaleString()}</p></div>
        </div>
        <div><span className="text-gray-500 text-sm">Prompt</span><p className="mt-1 p-3 bg-gray-50 rounded">{job.prompt}</p></div>
        {job.status === "completed" && job.output_url && (
          <div>
            <span className="text-gray-500 text-sm">Output</span>
            <video src={job.output_url} controls className="mt-1 w-full rounded border" />
          </div>
        )}
        {job.error && (
          <div>
            <span className="text-red-500 text-sm">Error</span>
            <p className="mt-1 p-3 bg-red-50 rounded text-red-700">{job.error}</p>
          </div>
        )}
        {(job.status === "pending" || job.status === "processing") && (
          <button onClick={cancelJob} className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
            Cancel Job
          </button>
        )}
      </div>
    </div>
  );
}
