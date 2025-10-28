'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Ticket, Calendar, Clock } from 'lucide-react';
import { showsAPI, moviesAPI, screensAPI, cinemaHallsAPI, areasAPI } from '@/utils/api';
import { Show, Movie, Screen, CinemaHall, Area } from '@/types';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function ShowsPage() {
  const [shows, setShows] = useState<Show[]>([]);
  const [allShows, setAllShows] = useState<Show[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [screens, setScreens] = useState<Screen[]>([]);
  const [allScreens, setAllScreens] = useState<Screen[]>([]);
  const [cinemaHalls, setCinemaHalls] = useState<CinemaHall[]>([]);
  const [allCinemaHalls, setAllCinemaHalls] = useState<CinemaHall[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [selectedCinemaHall, setSelectedCinemaHall] = useState<string>('');
  const [selectedScreen, setSelectedScreen] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShow, setEditingShow] = useState<Show | null>(null);
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();

  const selectedCinemaHallInForm = watch('cinema_hall');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [showsRes, moviesRes, screensRes, hallsRes, areasRes] = await Promise.all([
        showsAPI.getAll(),
        moviesAPI.getAll(),
        screensAPI.getAll(),
        cinemaHallsAPI.getAll(),
        areasAPI.getAll()
      ]);
      
      const showsData = showsRes.data.results || showsRes.data;
      const moviesData = moviesRes.data.results || moviesRes.data;
      const screensData = screensRes.data.results || screensRes.data;
      const hallsData = hallsRes.data.results || hallsRes.data;
      const areasData = areasRes.data.results || areasRes.data;
      
      setAllShows(Array.isArray(showsData) ? showsData : []);
      setShows(Array.isArray(showsData) ? showsData : []);
      setMovies(Array.isArray(moviesData) ? moviesData : []);
      setAllScreens(Array.isArray(screensData) ? screensData : []);
      setScreens(Array.isArray(screensData) ? screensData : []);
      setAllCinemaHalls(Array.isArray(hallsData) ? hallsData : []);
      setCinemaHalls(Array.isArray(hallsData) ? hallsData : []);
      setAreas(Array.isArray(areasData) ? areasData : []);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
      setAllShows([]);
      setShows([]);
      setMovies([]);
      setAllScreens([]);
      setScreens([]);
      setAllCinemaHalls([]);
      setCinemaHalls([]);
      setAreas([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter cinema halls when area changes
  useEffect(() => {
    if (selectedArea) {
      const filtered = allCinemaHalls.filter(hall => hall.area.toString() === selectedArea);
      setCinemaHalls(filtered);
      setSelectedCinemaHall('');
      setSelectedScreen('');
    } else {
      setCinemaHalls(allCinemaHalls);
    }
  }, [selectedArea, allCinemaHalls]);

  // Filter screens when cinema hall changes
  useEffect(() => {
    if (selectedCinemaHall) {
      const filtered = allScreens.filter(screen => screen.cinema_hall.toString() === selectedCinemaHall);
      setScreens(filtered);
      setSelectedScreen('');
    } else if (selectedArea) {
      const hallIds = cinemaHalls.map(hall => hall.id);
      const filtered = allScreens.filter(screen => hallIds.includes(screen.cinema_hall));
      setScreens(filtered);
    } else {
      setScreens(allScreens);
    }
  }, [selectedCinemaHall, selectedArea, allScreens, cinemaHalls]);

  // Filter shows
  useEffect(() => {
    let filtered = allShows;
    
    if (selectedScreen) {
      filtered = filtered.filter(show => show.screen.toString() === selectedScreen);
    } else if (selectedCinemaHall) {
      const screenIds = screens.map(s => s.id);
      filtered = filtered.filter(show => screenIds.includes(show.screen));
    } else if (selectedArea) {
      const screenIds = screens.map(s => s.id);
      filtered = filtered.filter(show => screenIds.includes(show.screen));
    }
    
    setShows(filtered);
  }, [selectedArea, selectedCinemaHall, selectedScreen, allShows, screens]);

  const onSubmit = async (data: any) => {
    try {
      if (editingShow) {
        // When editing, update the single show with the provided data
        // Don't include cinema_hall as it's not part of the Show model
        const updateData = {
          movie: parseInt(data.movie),
          screen: parseInt(data.screen),
          show_date: data.show_date,
          show_time: data.first_show_time || data.show_time,
          base_price: editingShow.base_price, // Keep existing base_price
          available_seats: editingShow.available_seats, // Keep existing available_seats
          is_active: data.is_active !== undefined ? data.is_active : true
        };
        console.log('Updating show with data:', updateData);
        await showsAPI.update(editingShow.id, updateData);
        toast.success('Show updated successfully');
        await fetchData();
        closeModal();
      } else {
        // Get the selected cinema hall's base price and screen's total seats
        const selectedHall = allCinemaHalls.find(h => h.id.toString() === data.cinema_hall);
        const selectedScreen = allScreens.find(s => s.id.toString() === data.screen);
        const basePrice = selectedHall?.base_seat_price || 0;
        const availableSeats = selectedScreen?.total_seats || 0;
        
        // Parse the first show time and create 5 shows with 3.5-hour gaps
        const [hours, minutes] = data.first_show_time.split(':').map(Number);
        const showTimes = [];
        
        for (let i = 0; i < 5; i++) {
          // Add 3.5 hours (3 hours 30 minutes) for each show
          const totalMinutes = (hours * 60 + minutes) + (i * 210); // 210 minutes = 3.5 hours
          const showHour = Math.floor(totalMinutes / 60) % 24; // Handle overflow past midnight
          const showMinute = totalMinutes % 60;
          const formattedTime = `${String(showHour).padStart(2, '0')}:${String(showMinute).padStart(2, '0')}`;
          showTimes.push(formattedTime);
        }
        
        console.log('Creating shows with times:', showTimes);
        
        const promises = showTimes.map((time, index) => {
          const showData = {
            movie: data.movie,
            screen: data.screen,
            show_date: data.show_date,
            show_time: time,
            base_price: basePrice,
            available_seats: availableSeats,
            is_active: data.is_active !== undefined ? data.is_active : true
          };
          console.log(`Show ${index + 1} data:`, showData);
          return showsAPI.create(showData);
        });
        
        const results = await Promise.all(promises);
        console.log('Shows created:', results);
        toast.success(`5 shows created successfully: ${showTimes.join(', ')}`);
        await fetchData();
        closeModal();
      }
    } catch (error: any) {
      console.error('Error saving show:', error);
      toast.error('Failed to save show');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this show?')) return;
    
    try {
      await showsAPI.delete(id);
      toast.success('Show deleted successfully');
      await fetchData();
    } catch (error: any) {
      console.error('Error deleting show:', error);
      toast.error('Failed to delete show');
    }
  };

  const openModal = (show?: Show) => {
    setIsModalOpen(true);
    
    if (show) {
      setEditingShow(show);
      // Find the cinema hall for this show's screen
      const screen = allScreens.find(s => s.id === show.screen);
      const cinemaHallId = screen?.cinema_hall;
      
      // Reset form with all values including cinema_hall
      // Use setTimeout to ensure modal is rendered before setting values
      setTimeout(() => {
        // Format show_time for time input (HH:MM format)
        const timeValue = show.show_time.substring(0, 5); // Get HH:MM from HH:MM:SS
        
        reset({
          movie: show.movie,
          cinema_hall: cinemaHallId ? String(cinemaHallId) : '',
          screen: show.screen,
          show_date: show.show_date,
          show_time: timeValue,
          first_show_time: timeValue,
          is_active: show.is_active
        });
      }, 100);
    } else {
      setEditingShow(null);
      reset({ is_active: true });
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingShow(null);
    reset({});
  };

  // Get available screens for selected cinema hall in form
  const getAvailableScreens = () => {
    if (selectedCinemaHallInForm) {
      return allScreens.filter(screen => screen.cinema_hall.toString() === selectedCinemaHallInForm);
    }
    return allScreens;
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Shows Management</h1>
            <p className="text-gray-600 mt-1">Schedule movies to halls and manage showtimes</p>
          </div>
          <Button onClick={() => openModal()}>
            <Plus className="w-4 h-4 mr-2" />
            Add Show
          </Button>
        </div>
        
        {/* Filters */}
        <div className="grid grid-cols-3 gap-4 bg-white p-4 rounded-lg shadow-sm">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Area
            </label>
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Areas</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}, Kathmandu
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Cinema Hall
            </label>
            <select
              value={selectedCinemaHall}
              onChange={(e) => setSelectedCinemaHall(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Cinema Halls</option>
              {cinemaHalls.map((hall) => (
                <option key={hall.id} value={hall.id}>
                  {hall.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Screen/Hall
            </label>
            <select
              value={selectedScreen}
              onChange={(e) => setSelectedScreen(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Screens</option>
              {screens.map((screen) => (
                <option key={screen.id} value={screen.id}>
                  {screen.cinema_hall_name} - {screen.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {shows && shows.length > 0 && shows.map((show) => (
          <div key={show.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-red-100 p-2 rounded-lg">
                  <Ticket className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{show.movie_title}</h3>
                  <p className="text-sm text-gray-600">{show.cinema_hall_name}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => openModal(show)}
                  className="text-gray-400 hover:text-primary-600"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(show.id)}
                  className="text-gray-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Screen:</span>
                <span className="font-medium">{show.screen_name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Date:</span>
                <span className="font-medium flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  {show.show_date}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Time:</span>
                <span className="font-medium flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  {show.show_time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Base Price:</span>
                <span className="font-medium">Rs. {show.base_price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Available Seats:</span>
                <span className="font-medium">{show.available_seats}</span>
              </div>
            </div>

            <div className={`text-xs px-2 py-1 rounded ${show.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
              {show.is_active ? 'Active' : 'Inactive'}
            </div>
          </div>
        ))}
      </div>

      {shows.length === 0 && (
        <div className="text-center py-12">
          <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No shows found</h3>
          <p className="text-gray-600 mb-4">Create your first show to schedule movies</p>
          <Button onClick={() => openModal()}>
            <Plus className="w-4 h-4 mr-2" />
            Add Show
          </Button>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingShow ? 'Edit Show' : 'Add New Show'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Movie *
              </label>
              <select
                {...register('movie', { required: 'Movie is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Movie</option>
                {movies.map((movie) => (
                  <option key={movie.id} value={movie.id}>
                    {movie.title}
                  </option>
                ))}
              </select>
              {errors.movie && <p className="mt-1 text-sm text-red-600">{errors.movie.message as string}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cinema Hall *
              </label>
              <select
                {...register('cinema_hall', { required: 'Cinema hall is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Cinema Hall</option>
                {allCinemaHalls.map((hall) => (
                  <option key={hall.id} value={hall.id}>
                    {hall.name}
                  </option>
                ))}
              </select>
              {errors.cinema_hall && <p className="mt-1 text-sm text-red-600">{errors.cinema_hall.message as string}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Screen/Hall *
            </label>
            <select
              {...register('screen', { required: 'Screen is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              disabled={!selectedCinemaHallInForm}
            >
              <option value="">Select Screen</option>
              {getAvailableScreens().map((screen) => (
                <option key={screen.id} value={screen.id}>
                  {screen.name} ({screen.screen_type})
                </option>
              ))}
            </select>
            {errors.screen && <p className="mt-1 text-sm text-red-600">{errors.screen.message as string}</p>}
            {!selectedCinemaHallInForm && <p className="mt-1 text-xs text-gray-500">Select a cinema hall first</p>}
          </div>

          <Input
            label="Show Date"
            type="date"
            {...register('show_date', { required: 'Show date is required' })}
            error={errors.show_date?.message as string}
          />

          <div>
            <Input
              label="First Show Time"
              type="time"
              {...register('first_show_time', { required: 'First show time is required' })}
              error={errors.first_show_time?.message as string}
            />
            <p className="mt-1 text-xs text-gray-500">
              5 shows will be created with 3.5-hour gaps from this time
            </p>
          </div>

          {watch('first_show_time') && (() => {
            const firstTime = watch('first_show_time');
            if (!firstTime) return null;
            
            const [hours, minutes] = firstTime.split(':').map(Number);
            const showTimes = [];
            
            for (let i = 0; i < 5; i++) {
              // Add 3.5 hours (210 minutes) for each show
              const totalMinutes = (hours * 60 + minutes) + (i * 210);
              const showHour = Math.floor(totalMinutes / 60) % 24;
              const showMinute = totalMinutes % 60;
              const period = showHour >= 12 ? 'PM' : 'AM';
              const displayHour = showHour > 12 ? showHour - 12 : (showHour === 0 ? 12 : showHour);
              showTimes.push(`${displayHour}:${String(showMinute).padStart(2, '0')} ${period}`);
            }
            
            return (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Show Times Preview
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {showTimes.map((time, index) => (
                    <div key={index} className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <div className="text-xs text-gray-600 mb-1">Show {index + 1}</div>
                      <div className="font-semibold text-blue-900">{time}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {selectedCinemaHallInForm && (() => {
            const hall = allCinemaHalls.find(h => h.id.toString() === selectedCinemaHallInForm);
            if (hall) {
              return (
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <h4 className="font-medium text-gray-900 mb-2">Pricing (from Cinema Hall)</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Base Seat Price:</span>
                      <span className="font-semibold ml-2">Rs. {hall.base_seat_price}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">VIP Seat Price:</span>
                      <span className="font-semibold ml-2">Rs. {hall.vip_seat_price}</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    These prices are set at the cinema hall level and will be used for all shows
                  </p>
                </div>
              );
            }
            return null;
          })()}

          <div className="flex items-center">
            <input
              type="checkbox"
              {...register('is_active')}
              defaultChecked
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label className="ml-2 text-sm text-gray-700">Active</label>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit">
              {editingShow ? 'Update' : 'Create'} Show
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
