'use client';

import { useEffect, useState } from 'react';
import { Search, Calendar, MapPin, Clock, Film, ChevronRight, Filter } from 'lucide-react';
import { moviesAPI, showsAPI, areasAPI, cinemaHallsAPI } from '@/utils/api';
import { Movie, Show, Area, CinemaHall } from '@/types';
import toast from 'react-hot-toast';

export default function BookingsPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [shows, setShows] = useState<Show[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [cinemaHalls, setCinemaHalls] = useState<CinemaHall[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [moviesRes, showsRes, areasRes, hallsRes] = await Promise.all([
        moviesAPI.getAll(),
        showsAPI.getAll(),
        areasAPI.getAll(),
        cinemaHallsAPI.getAll()
      ]);
      
      const moviesData = moviesRes.data.results || moviesRes.data;
      const showsData = showsRes.data.results || showsRes.data;
      const areasData = areasRes.data.results || areasRes.data;
      const hallsData = hallsRes.data.results || hallsRes.data;
      
      const activeMovies = Array.isArray(moviesData) ? moviesData.filter(m => m.is_active) : [];
      const activeShows = Array.isArray(showsData) ? showsData.filter(s => s.is_active) : [];
      
      console.log('Active movies:', activeMovies.length);
      console.log('Active shows:', activeShows.length);
      console.log('Show dates:', activeShows.map(s => s.show_date));
      console.log('Selected date:', selectedDate);
      
      setMovies(activeMovies);
      setShows(activeShows);
      setAreas(Array.isArray(areasData) ? areasData : []);
      setCinemaHalls(Array.isArray(hallsData) ? hallsData : []);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  // Get unique genres and languages
  const genres = Array.from(new Set(movies.map(m => m.genre)));
  const languages = Array.from(new Set(movies.map(m => m.language)));

  // Get search suggestions
  const searchSuggestions = movies.filter(movie => {
    if (!searchQuery) return false;
    return movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
           movie.genre.toLowerCase().includes(searchQuery.toLowerCase()) ||
           movie.language.toLowerCase().includes(searchQuery.toLowerCase());
  }).slice(0, 5);

  // Filter movies based on search and filters
  const filteredMovies = movies.filter(movie => {
    const matchesSearch = !searchQuery || 
                         movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         movie.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = !selectedGenre || movie.genre === selectedGenre;
    const matchesLanguage = !selectedLanguage || movie.language === selectedLanguage;
    
    // Check if movie has shows on selected date
    const hasShows = shows.some(show => {
      console.log(`Checking show: movie=${show.movie}, date=${show.show_date}, looking for movie=${movie.id}, date=${selectedDate}`);
      return show.movie === movie.id && show.show_date === selectedDate;
    });
    
    console.log(`Movie ${movie.title}: search=${matchesSearch}, genre=${matchesGenre}, lang=${matchesLanguage}, shows=${hasShows}`);
    
    // Show movie if it matches filters AND has shows
    return matchesSearch && matchesGenre && matchesLanguage && hasShows;
  });
  
  console.log('Filtered movies count:', filteredMovies.length);

  // Get shows for a specific movie
  const getMovieShows = (movieId: number) => {
    return shows.filter(show => {
      if (show.movie !== movieId || show.show_date !== selectedDate) {
        return false;
      }
      
      // If area filter is selected, check if the show's cinema hall is in that area
      if (selectedArea) {
        const hall = cinemaHalls.find(h => h.name === show.cinema_hall_name);
        return hall && hall.area.toString() === selectedArea;
      }
      
      return true;
    });
  };

  // Group shows by cinema hall
  const groupShowsByHall = (movieShows: Show[]) => {
    const grouped: { [key: string]: Show[] } = {};
    movieShows.forEach(show => {
      const hallName = show.cinema_hall_name;
      if (!grouped[hallName]) {
        grouped[hallName] = [];
      }
      grouped[hallName].push(show);
    });
    return grouped;
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Book Movie Tickets</h1>
        <p className="text-gray-600">Select your movie and show time</p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 z-10" />
              <input
                type="text"
                placeholder="Search movies..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              
              {/* Suggestions Dropdown */}
              {showSuggestions && searchQuery && searchSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
                  {searchSuggestions.map((movie) => {
                    const movieShows = getMovieShows(movie.id);
                    const hasShows = movieShows.length > 0;
                    
                    return (
                      <button
                        key={movie.id}
                        onClick={() => {
                          setSearchQuery(movie.title);
                          setShowSuggestions(false);
                          // Scroll to the movie in the list
                          setTimeout(() => {
                            const movieElement = document.getElementById(`movie-${movie.id}`);
                            if (movieElement) {
                              movieElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              movieElement.classList.add('ring-4', 'ring-primary-500', 'ring-opacity-50');
                              setTimeout(() => {
                                movieElement.classList.remove('ring-4', 'ring-primary-500', 'ring-opacity-50');
                              }, 2000);
                            }
                          }, 100);
                        }}
                        className="w-full px-4 py-3 hover:bg-gray-50 flex items-center space-x-3 text-left border-b last:border-b-0"
                      >
                        <div className="flex-shrink-0 w-12 h-16 bg-gradient-to-br from-red-100 to-red-200 rounded flex items-center justify-center">
                          <Film className="w-6 h-6 text-red-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-gray-900 truncate">{movie.title}</div>
                          <div className="text-sm text-gray-600 flex items-center space-x-2">
                            <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">{movie.genre}</span>
                            <span className="text-xs">{movie.language}</span>
                            <span className="text-xs">{movie.duration} mins</span>
                          </div>
                          {!hasShows && (
                            <div className="text-xs text-red-500 mt-1">No shows on selected date</div>
                          )}
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Date */}
          <div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Genre */}
          <div>
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Genres</option>
              {genres.map(genre => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          </div>

          {/* Language */}
          <div>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Languages</option>
              {languages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Area Filter */}
        <div className="mt-4">
          <div className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-gray-400" />
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Areas</option>
              {areas.map(area => (
                <option key={area.id} value={area.id}>{area.name}, Kathmandu</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Movies List */}
      <div className="space-y-6">
        {filteredMovies.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <Film className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No movies found</h3>
            <p className="text-gray-600">Try adjusting your filters or select a different date</p>
          </div>
        ) : (
          filteredMovies.map(movie => {
            const movieShows = getMovieShows(movie.id);
            const groupedShows = groupShowsByHall(movieShows);
            
            return (
              <div 
                key={movie.id} 
                id={`movie-${movie.id}`}
                className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all"
              >
                <div className="p-6">
                  <div className="flex gap-6">
                    {/* Movie Poster */}
                    <div className="flex-shrink-0">
                      <div className="w-32 h-48 bg-gradient-to-br from-red-100 to-red-200 rounded-lg flex items-center justify-center">
                        <Film className="w-12 h-12 text-red-400" />
                      </div>
                    </div>

                    {/* Movie Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h2 className="text-2xl font-bold text-gray-900 mb-2">{movie.title}</h2>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="px-2 py-1 bg-gray-100 rounded">{movie.genre}</span>
                            <span>{movie.language}</span>
                            <span>{movie.duration} mins</span>
                            {movie.rating && <span>⭐ {movie.rating}/10</span>}
                          </div>
                        </div>
                      </div>

                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{movie.description}</p>

                      {/* Shows by Cinema Hall */}
                      <div className="space-y-4">
                        {Object.entries(groupedShows).map(([hallName, hallShows]) => (
                          <div key={hallName} className="border-t pt-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center space-x-2">
                                <MapPin className="w-4 h-4 text-gray-500" />
                                <span className="font-semibold text-gray-900">{hallName}</span>
                              </div>
                            </div>

                            {/* Show Times */}
                            <div className="flex flex-wrap gap-3">
                              {hallShows.sort((a, b) => a.show_time.localeCompare(b.show_time)).map(show => (
                                <button
                                  key={show.id}
                                  className="group relative px-6 py-3 border-2 border-green-500 rounded-lg hover:bg-green-500 transition-colors"
                                >
                                  <div className="flex items-center space-x-2">
                                    <Clock className="w-4 h-4 text-green-600 group-hover:text-white" />
                                    <span className="font-semibold text-green-600 group-hover:text-white">
                                      {show.show_time.substring(0, 5)}
                                    </span>
                                  </div>
                                  <div className="text-xs text-gray-600 group-hover:text-white mt-1">
                                    {show.available_seats} seats
                                  </div>
                                  <ChevronRight className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-green-600 group-hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
