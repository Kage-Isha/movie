'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Film } from 'lucide-react';
import { moviesAPI } from '@/utils/api';
import { Movie } from '@/types';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await moviesAPI.getAll();
      // Handle both paginated and non-paginated responses
      const moviesData = response.data.results || response.data;
      setMovies(Array.isArray(moviesData) ? moviesData : []);
    } catch (error: any) {
      console.error('Error fetching movies:', error);
      const message = error.response?.data?.message || error.message || 'Failed to fetch movies';
      toast.error(message);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      // Check if there's a file upload (must have FileList with at least one file)
      const hasFile = data.poster && data.poster instanceof FileList && data.poster.length > 0 && data.poster[0];
      
      // Prepare clean data with proper types
      const cleanData: any = {
        title: data.title,
        description: data.description,
        genre: data.genre,
        language: data.language,
        duration: parseInt(data.duration),
        release_date: data.release_date,
        director: data.director,
        is_active: data.is_active === true || data.is_active === 'true' || data.is_active === 'on'
      };
      
      // Add optional fields
      if (data.cast && data.cast.trim()) {
        cleanData.cast = data.cast;
      }
      if (data.rating && data.rating !== '') {
        cleanData.rating = parseFloat(data.rating);
      }
      
      if (hasFile) {
        const formData = new FormData();
        
        // Add poster file
        formData.append('poster', data.poster[0]);
        
        // Add all other fields
        Object.keys(cleanData).forEach(key => {
          formData.append(key, String(cleanData[key]));
        });

        if (editingMovie) {
          await moviesAPI.update(editingMovie.id, formData);
          toast.success('Movie updated successfully');
        } else {
          await moviesAPI.create(formData);
          toast.success('Movie created successfully');
        }
      } else {
        // No file, send as JSON (don't include poster field at all)
        if (editingMovie) {
          await moviesAPI.update(editingMovie.id, cleanData);
          toast.success('Movie updated successfully');
        } else {
          await moviesAPI.create(cleanData);
          toast.success('Movie created successfully');
        }
      }
      
      await fetchMovies();
      closeModal();
    } catch (error: any) {
      console.error('Error saving movie:', error);
      console.error('Error response:', error.response?.data);
      const errorData = error.response?.data;
      let message = 'Failed to save movie';
      
      if (errorData) {
        if (typeof errorData === 'object') {
          // Show field-specific errors
          const errors = Object.entries(errorData).map(([field, msgs]) => {
            const msgArray = Array.isArray(msgs) ? msgs : [msgs];
            return `${field}: ${msgArray.join(', ')}`;
          }).join('\n');
          message = errors || message;
        } else {
          message = errorData.message || errorData.toString();
        }
      }
      
      toast.error(message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this movie?')) return;
    
    try {
      await moviesAPI.delete(id);
      toast.success('Movie deleted successfully');
      await fetchMovies();
    } catch (error: any) {
      console.error('Error deleting movie:', error);
      const message = error.response?.data?.message || error.message || 'Failed to delete movie. It may have associated shows.';
      toast.error(message);
    }
  };

  const openModal = (movie?: Movie) => {
    if (movie) {
      setEditingMovie(movie);
      // Don't include poster in reset as it's a file input
      const { poster, ...movieData } = movie as any;
      reset(movieData);
    } else {
      setEditingMovie(null);
      reset({ is_active: true });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingMovie(null);
    reset({});
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Movies</h1>
          <p className="text-gray-600 mt-1">Manage movie catalog</p>
        </div>
        <Button onClick={() => openModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Movie
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {movies && movies.length > 0 && movies.map((movie) => (
          <div key={movie.id} className="group relative bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden">
            {/* Poster Image */}
            <div className="relative h-80 overflow-hidden bg-gradient-to-b from-gray-800 to-gray-900">
              {movie.poster ? (
                <img 
                  src={movie.poster} 
                  alt={movie.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Film className="w-20 h-20 text-gray-600" />
                </div>
              )}
              
              {/* Overlay with action buttons */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute top-3 right-3 flex space-x-2">
                  <button
                    onClick={() => openModal(movie)}
                    className="bg-white/90 hover:bg-white p-2 rounded-full shadow-lg transition-all"
                    title="Edit Movie"
                  >
                    <Edit className="w-4 h-4 text-gray-800" />
                  </button>
                  <button
                    onClick={() => handleDelete(movie.id)}
                    className="bg-red-500/90 hover:bg-red-600 p-2 rounded-full shadow-lg transition-all"
                    title="Delete Movie"
                  >
                    <Trash2 className="w-4 h-4 text-white" />
                  </button>
                </div>
                
                {/* Movie info overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <div className="flex items-center space-x-2 mb-2">
                    {movie.rating && (
                      <div className="bg-yellow-500 px-2 py-1 rounded text-xs font-bold text-gray-900">
                        ⭐ {movie.rating}
                      </div>
                    )}
                    <div className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded text-xs">
                      {movie.language}
                    </div>
                    <div className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded text-xs">
                      {movie.duration} min
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Movie Details */}
            <div className="p-4">
              <h3 className="font-bold text-gray-900 text-lg mb-1 line-clamp-1">{movie.title}</h3>
              <p className="text-sm text-gray-600 mb-2">{movie.genre}</p>
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">{movie.description}</p>
              
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Dir: {movie.director}</span>
                <span>{new Date(movie.release_date).getFullYear()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {movies.length === 0 && (
        <div className="text-center py-12">
          <Film className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No movies found</h3>
          <p className="text-gray-600 mb-4">Get started by adding your first movie</p>
          <Button onClick={() => openModal()}>
            <Plus className="w-4 h-4 mr-2" />
            Add Movie
          </Button>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingMovie ? 'Edit Movie' : 'Add New Movie'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Poster Image {editingMovie && '(Optional - leave empty to keep current poster)'}
            </label>
            {editingMovie && editingMovie.poster && (
              <div className="mb-2">
                <img 
                  src={editingMovie.poster} 
                  alt="Current poster" 
                  className="h-32 w-auto rounded border border-gray-300"
                />
                <p className="text-xs text-gray-500 mt-1">Current poster</p>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              {...register('poster')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <p className="mt-1 text-xs text-gray-500">
              {editingMovie ? 'Upload new image to replace current poster' : 'Upload movie poster image (JPG, PNG, etc.)'}
            </p>
          </div>

          <Input
            label="Movie Title"
            {...register('title', { required: 'Title is required' })}
            error={errors.title?.message as string}
            placeholder="e.g., Inception"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <textarea
              {...register('description', { required: 'Description is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
              placeholder="Movie description..."
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message as string}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Genre *
              </label>
              <select
                {...register('genre', { required: 'Genre is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Genre</option>
                <option value="ACTION">Action</option>
                <option value="COMEDY">Comedy</option>
                <option value="DRAMA">Drama</option>
                <option value="HORROR">Horror</option>
                <option value="ROMANCE">Romance</option>
                <option value="THRILLER">Thriller</option>
                <option value="SCI-FI">Science Fiction</option>
                <option value="ANIMATION">Animation</option>
              </select>
              {errors.genre && <p className="mt-1 text-sm text-red-600">{errors.genre.message as string}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Language *
              </label>
              <select
                {...register('language', { required: 'Language is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Language</option>
                <option value="ENGLISH">English</option>
                <option value="HINDI">Hindi</option>
                <option value="NEPALI">Nepali</option>
                <option value="TAMIL">Tamil</option>
                <option value="TELUGU">Telugu</option>
              </select>
              {errors.language && <p className="mt-1 text-sm text-red-600">{errors.language.message as string}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Duration (minutes)"
              type="number"
              {...register('duration', { required: 'Duration is required', min: 1 })}
              error={errors.duration?.message as string}
              placeholder="120"
            />

            <Input
              label="Release Date"
              type="date"
              {...register('release_date', { required: 'Release date is required' })}
              error={errors.release_date?.message as string}
            />
          </div>

          <Input
            label="Director"
            {...register('director', { required: 'Director is required' })}
            error={errors.director?.message as string}
            placeholder="Christopher Nolan"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cast (Optional)
            </label>
            <textarea
              {...register('cast')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={2}
              placeholder="Leonardo DiCaprio, Tom Hardy, Ellen Page"
            />
            <p className="mt-1 text-xs text-gray-500">Enter cast members separated by commas</p>
          </div>

          <Input
            label="Rating (0-10)"
            type="number"
            step="0.1"
            {...register('rating', { min: 0, max: 10 })}
            error={errors.rating?.message as string}
            placeholder="8.5"
          />

          <div className="flex items-center">
            <input
              type="checkbox"
              {...register('is_active')}
              defaultChecked={editingMovie ? editingMovie.is_active : true}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label className="ml-2 text-sm text-gray-700">Active</label>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit">
              {editingMovie ? 'Update' : 'Create'} Movie
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
