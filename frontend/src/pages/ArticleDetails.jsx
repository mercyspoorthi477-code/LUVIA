import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import { ArrowLeft, Clock, User, PlayCircle, Loader2, AlertCircle } from "lucide-react";

const ArticleDetails = () => {
  const { id } = useParams();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    api
      .get(`/article/${id}`)
      .then((res) => {
        if (isMounted) {
          setArticle(res.data);
          setError(null);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error("Failed to load article:", err);
          setError(err.response?.data?.message || "Article not found or failed to load");
          setArticle(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-pink-400" />
        <span className="text-lg">Loading Article...</span>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-white px-4 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-400" />
        <h1 className="text-3xl font-bold">{error || "Article Not Found"}</h1>
        <p className="text-gray-400 text-sm max-w-md">
          The requested health article could not be retrieved. Please check the URL or browse available articles.
        </p>

        <Link
          to="/health"
          className="mt-4 px-6 py-3 rounded-xl bg-pink-500 hover:bg-pink-600 transition-colors inline-flex items-center gap-2"
        >
          <ArrowLeft size={18} />
          Back to Health Hub
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1023] text-white">

      <img
        src={article.image}
        alt={article.title}
        className="w-full h-[420px] object-cover"
      />

      <div className="max-w-5xl mx-auto px-6 py-10">

        <Link
          to="/health"
          className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors mb-8"
        >
          <ArrowLeft size={18} />
          Back to Articles
        </Link>

        <div>
          <span className="px-4 py-2 rounded-full bg-pink-500 text-sm font-semibold">
            {article.category}
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold mt-6">
          {article.title}
        </h1>

        <div className="flex flex-wrap gap-6 sm:gap-8 mt-6 text-gray-300 text-sm">

          <div className="flex items-center gap-2">
            <User size={18} className="text-pink-400" />
            <span>{article.author || "LUVIA Health Team"}</span>
          </div>

          <div className="flex items-center gap-2">
            <Clock size={18} className="text-cyan-400" />
            <span>{article.readTime || "5 min read"}</span>
          </div>

        </div>

        <div className="mt-10 text-lg leading-9 text-gray-300 whitespace-pre-line">
          {article.content}
        </div>

        <div className="mt-10 bg-white/10 rounded-3xl p-8 border border-white/10">

          <h2 className="text-2xl sm:text-3xl font-bold mb-5 text-white">
            💜 Health Tips
          </h2>

          <ul className="space-y-3 text-gray-300">

            <li>✅ Stay hydrated throughout the day.</li>

            <li>✅ Eat iron-rich foods like spinach and beans.</li>

            <li>✅ Sleep at least 7–8 hours every night.</li>

            <li>✅ Exercise regularly to improve hormonal balance.</li>

            <li>✅ Track your cycle every month.</li>

            <li>✅ Consult a doctor for severe pain or irregular periods.</li>

          </ul>

        </div>

        {/* Video Link (rendered gracefully only when present) */}
        {article.videoLink && article.videoLink.trim() !== "" ? (
          <div className="mt-10">
            <a
              href={article.videoLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-red-600 hover:bg-red-700 transition-colors font-medium shadow-lg shadow-red-600/30"
            >
              <PlayCircle size={24} />
              <span>Watch Related Video</span>
            </a>
          </div>
        ) : null}

      </div>

    </div>
  );
};

export default ArticleDetails;
