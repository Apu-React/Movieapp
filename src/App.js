import React, { useState, useEffect, useRef } from 'react';
import './App.css';

// Simple SVG Icons
const ChevronLeft = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="15 18 9 12 15 6"></polyline>
  </svg>
);

const ChevronRight = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="9 18 15 12 9 6"></polyline>
  </svg>
);

const Play = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5 3 19 12 5 21 5 3"></polygon>
  </svg>
);

const Plus = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const Info = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="16" x2="12" y2="12"></line>
    <line x1="12" y1="8" x2="12.01" y2="8"></line>
  </svg>
);

const VolumeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
  </svg>
);

const Star = ({ filled }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? "#ffd700" : "none"} stroke="#ffd700" strokeWidth="2">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);

const MovieBanner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const timerRef = useRef(null);

  // Replace with your TMDB API key
  const API_KEY = '54645ab7d652264744dd78a7a0c55f99';
  const BASE_URL = 'https://api.themoviedb.org/3';
  const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/original';

  // Genre mapping
  const genreMap = {
    28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
    99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
    27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance", 878: "Sci-Fi",
    10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western"
  };

  // Fetch popular/trending movies from TMDB
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${BASE_URL}/trending/movie/week?api_key=${API_KEY}`
        );
        const data = await response.json();
        
        // Transform TMDB data to our format
        const transformedMovies = data.results.slice(0, 5).map(movie => {
          const genres = movie.genre_ids.slice(0, 3).map(id => genreMap[id]).filter(Boolean);
          return {
            id: movie.id,
            title: movie.title,
            description: movie.overview,
            genres: genres.join(' • '),
            rating: movie.vote_average.toFixed(1),
            voteCount: movie.vote_count,
            image: `${IMAGE_BASE_URL}${movie.backdrop_path}`,
            releaseDate: movie.release_date,
            popularity: movie.popularity
          };
        });
        
        setMovies(transformedMovies);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching movies:', error);
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  const startAutoPlay = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % movies.length);
    }, 6000);
  };

  const stopAutoPlay = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  };

  useEffect(() => {
    if (isAutoPlaying && movies.length > 0) {
      startAutoPlay();
    } else {
      stopAutoPlay();
    }

    return () => stopAutoPlay();
  }, [isAutoPlaying, currentSlide, movies]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + movies.length) % movies.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % movies.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const renderStars = (rating) => {
    const stars = Math.round(rating / 2);
    return (
      <div className="stars">
        {[...Array(5)].map((_, i) => (
          <Star key={i} filled={i < stars} />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading movies...</p>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="error-container">
        <p>No movies found. Please check your API key.</p>
      </div>
    );
  }

  return (
    <div className="banner-container">
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="nav-brand">MOVIEFLIX</div>
        <div className="nav-links">
          <a href="#home" className="active">Home</a>
          <a href="#movies">Movies</a>
          <a href="#series">TV Series</a>
          <a href="#trending">Trending</a>
          <a href="#mylist">My List</a>
        </div>
        <div className="nav-actions">
          <button className="search-btn">🔍</button>
          <button className="profile-btn">👤</button>
        </div>
      </nav>

      {/* Slides */}
      <div className="slides-wrapper">
        {movies.map((movie, index) => (
          <div
            key={movie.id}
            className={`slide ${index === currentSlide ? 'active' : ''} ${
              index < currentSlide ? 'prev' : ''
            } ${index > currentSlide ? 'next' : ''}`}
          >
            <img src={movie.image} alt={movie.title} className="banner-image" />
            <div className="banner-overlay" />
            
            {/* Content */}
            <div className="banner-content">
              <div className="movie-info">
                <div className="movie-badge">TRENDING NOW</div>
                <h1 className="movie-title">{movie.title}</h1>
                
                <div className="movie-meta">
                  <div className="rating-container">
                    {renderStars(movie.rating)}
                    <span className="rating-number">{movie.rating}/10</span>
                  </div>
                  <span className="year">{movie.releaseDate?.substring(0, 4)}</span>
                  <span className="quality-badge">4K UHD</span>
                </div>

                <div className="genre-tags">
                  {movie.genres.split(' • ').map((genre, idx) => (
                    <span key={idx} className="genre-tag">{genre}</span>
                  ))}
                </div>
                
                <p className="movie-description">{movie.description}</p>
                
                <div className="action-buttons">
                  <button className="btn btn-play">
                    <Play />
                    <span>Play Now</span>
                  </button>
                  <button className="btn btn-outline">
                    <Plus />
                  </button>
                  <button className="btn btn-outline">
                    <Info />
                  </button>
                </div>

                <div className="movie-stats">
                  <span>👁️ {(movie.voteCount / 1000).toFixed(1)}K views</span>
                  <span>🔥 Popularity: {Math.round(movie.popularity)}</span>
                </div>
              </div>
            </div>

            {/* Mute Button */}
            <button className="mute-btn" onClick={() => setIsMuted(!isMuted)}>
              <VolumeIcon />
            </button>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button className="nav-arrow nav-arrow-left" onClick={goToPrevious}>
        <ChevronLeft />
      </button>
      <button className="nav-arrow nav-arrow-right" onClick={goToNext}>
        <ChevronRight />
      </button>

      {/* Dots Navigation */}
      <div className="dots-container">
        {movies.map((movie, index) => (
          <button
            key={index}
            className={`dot ${index === currentSlide ? 'active' : ''}`}
            onClick={() => goToSlide(index)}
          >
            <span className="dot-label">{movie.title}</span>
            <div className="dot-progress">
              {index === currentSlide && isAutoPlaying && (
                <div className="progress-bar" />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <MovieBanner />
      
      {/* Additional content sections */}
      <div className="content-section">
        <h2 className="section-title">Continue Watching</h2>
        <div className="movie-grid">
          <div className="movie-card">
            <div className="movie-placeholder">🎬</div>
            <p>Movie 1</p>
          </div>
          <div className="movie-card">
            <div className="movie-placeholder">🎬</div>
            <p>Movie 2</p>
          </div>
          <div className="movie-card">
            <div className="movie-placeholder">🎬</div>
            <p>Movie 3</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;