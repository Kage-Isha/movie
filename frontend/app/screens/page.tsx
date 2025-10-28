'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Monitor, Play, Gift, Tag } from 'lucide-react';
import { screensAPI, cinemaHallsAPI, areasAPI, showsAPI, specialOffersAPI } from '@/utils/api';
import { Screen, CinemaHall, Area, Show, SpecialOffer } from '@/types';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function ScreensPage() {
  const [screens, setScreens] = useState<Screen[]>([]);
  const [allScreens, setAllScreens] = useState<Screen[]>([]);
  const [cinemaHalls, setCinemaHalls] = useState<CinemaHall[]>([]);
  const [allCinemaHalls, setAllCinemaHalls] = useState<CinemaHall[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [selectedCinemaHall, setSelectedCinemaHall] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingScreen, setViewingScreen] = useState<Screen | null>(null);
  const [viewingScreenShows, setViewingScreenShows] = useState<Show[]>([]);
  const [viewingScreenHall, setViewingScreenHall] = useState<CinemaHall | null>(null);
  const [viewingScreenOffers, setViewingScreenOffers] = useState<SpecialOffer[]>([]);
  const [editingScreen, setEditingScreen] = useState<Screen | null>(null);
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm();

  const rows = watch('rows');
  const columns = watch('columns');
  const selectedCinemaHallInForm = watch('cinema_hall');
  
  // Get available screen numbers for selected cinema hall
  const getAvailableScreenNumbers = (cinemaHallId: number) => {
    const hall = allCinemaHalls.find(h => h.id === cinemaHallId);
    if (!hall) return [];
    
    const existingScreens = allScreens.filter(s => s.cinema_hall === cinemaHallId);
    const existingNumbers = existingScreens.map(s => s.screen_number);
    
    const available = [];
    for (let i = 1; i <= hall.total_halls; i++) {
      available.push({
        number: i,
        exists: existingNumbers.includes(i),
        screen: existingScreens.find(s => s.screen_number === i)
      });
    }
    return available;
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [screensRes, hallsRes, areasRes] = await Promise.all([
        screensAPI.getAll(),
        cinemaHallsAPI.getAll(),
        areasAPI.getAll()
      ]);
      
      // Handle both paginated and non-paginated responses
      const screensData = screensRes.data.results || screensRes.data;
      const hallsData = hallsRes.data.results || hallsRes.data;
      const areasData = areasRes.data.results || areasRes.data;
      
      const screensArray = Array.isArray(screensData) ? screensData : [];
      const hallsArray = Array.isArray(hallsData) ? hallsData : [];
      const areasArray = Array.isArray(areasData) ? areasData : [];
      
      setAllScreens(screensArray);
      setScreens(screensArray);
      setAllCinemaHalls(hallsArray);
      setCinemaHalls(hallsArray);
      setAreas(areasArray);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      const message = error.response?.data?.message || error.message || 'Failed to fetch data';
      toast.error(message);
      // Set empty arrays on error to prevent map errors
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
      setSelectedCinemaHall(''); // Reset cinema hall selection
    } else {
      setCinemaHalls(allCinemaHalls);
    }
  }, [selectedArea, allCinemaHalls]);

  // Filter screens when area or cinema hall changes
  useEffect(() => {
    let filtered = allScreens;
    
    if (selectedCinemaHall) {
      filtered = filtered.filter(screen => screen.cinema_hall.toString() === selectedCinemaHall);
    } else if (selectedArea) {
      const hallIds = cinemaHalls.map(hall => hall.id);
      filtered = filtered.filter(screen => hallIds.includes(screen.cinema_hall));
    }
    
    setScreens(filtered);
  }, [selectedArea, selectedCinemaHall, allScreens, cinemaHalls]);

  const onSubmit = async (data: any) => {
    try {
      // Calculate total seats
      data.total_seats = parseInt(data.rows) * parseInt(data.columns);
      
      if (editingScreen) {
        await screensAPI.update(editingScreen.id, data);
        toast.success('Screen updated successfully');
      } else {
        await screensAPI.create(data);
        toast.success('Screen created successfully');
      }
      await fetchData();
      closeModal();
    } catch (error: any) {
      console.error('Error saving screen:', error);
      const message = error.response?.data?.message || error.message || 'Failed to save screen';
      toast.error(message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this screen?')) return;
    
    try {
      await screensAPI.delete(id);
      toast.success('Screen deleted successfully');
      await fetchData();
    } catch (error: any) {
      console.error('Error deleting screen:', error);
      const message = error.response?.data?.message || error.message || 'Failed to delete screen. It may have associated shows or seats.';
      toast.error(message);
    }
  };

  const handleGenerateSeats = async (id: number) => {
    if (!confirm('This will delete existing seats and generate new ones. Continue?')) return;
    
    try {
      const response = await screensAPI.generateSeats(id);
      toast.success(`Generated ${response.data.total_seats} seats successfully`);
      await fetchData();
    } catch (error: any) {
      console.error('Error generating seats:', error);
      const message = error.response?.data?.message || error.message || 'Failed to generate seats';
      toast.error(message);
    }
  };

  const openModal = (screen?: Screen, hallNumber?: number) => {
    if (screen) {
      setEditingScreen(screen);
      reset(screen);
    } else {
      setEditingScreen(null);
      const defaultData: any = { 
        is_active: true, 
        screen_type: '2D',
        cinema_hall: selectedCinemaHall
      };
      if (hallNumber) {
        defaultData.screen_number = hallNumber;
        defaultData.name = `Hall ${hallNumber}`;
      }
      reset(defaultData);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingScreen(null);
    reset({});
  };

  const openViewModal = async (screen: Screen) => {
    setViewingScreen(screen);
    setIsViewModalOpen(true);
    
    // Fetch shows, hall details, and special offers for this screen
    try {
      const [showsRes, hallRes, offersRes] = await Promise.all([
        showsAPI.getAll(),
        cinemaHallsAPI.getById(screen.cinema_hall),
        specialOffersAPI.getAll()
      ]);
      
      const showsData = showsRes.data.results || showsRes.data;
      const screenShows = Array.isArray(showsData) 
        ? showsData.filter((show: Show) => show.screen === screen.id && show.is_active)
        : [];
      setViewingScreenShows(screenShows);
      
      setViewingScreenHall(hallRes.data);
      
      // Filter active special offers for this cinema hall
      const offersData = offersRes.data.results || offersRes.data;
      const hallOffers = Array.isArray(offersData)
        ? offersData.filter((offer: SpecialOffer) => 
            offer.cinema_hall === screen.cinema_hall && offer.is_currently_valid
          )
        : [];
      setViewingScreenOffers(hallOffers);
    } catch (error) {
      console.error('Error fetching data:', error);
      setViewingScreenShows([]);
      setViewingScreenHall(null);
      setViewingScreenOffers([]);
    }
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setViewingScreen(null);
    setViewingScreenShows([]);
    setViewingScreenHall(null);
    setViewingScreenOffers([]);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Screens/Halls Configuration</h1>
            <p className="text-gray-600 mt-1">Configure seat layouts for existing halls</p>
          </div>
        </div>
        
        {/* Filters */}
        <div className="grid grid-cols-2 gap-4 bg-white p-4 rounded-lg shadow-sm">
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
              disabled={!selectedArea && cinemaHalls.length === 0}
            >
              <option value="">All Cinema Halls</option>
              {cinemaHalls.map((hall) => (
                <option key={hall.id} value={hall.id}>
                  {hall.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {(selectedArea || selectedCinemaHall) && selectedCinemaHall && (() => {
          const hall = cinemaHalls.find(h => h.id.toString() === selectedCinemaHall);
          if (!hall) return null;
          
          const hallScreens = [];
          for (let i = 1; i <= hall.total_halls; i++) {
            const existingScreen = screens.find(s => s.screen_number === i && s.cinema_hall.toString() === selectedCinemaHall);
            hallScreens.push({
              hallNumber: i,
              screen: existingScreen,
              configured: !!existingScreen
            });
          }
          
          return hallScreens.map((item) => (
            <div key={item.hallNumber} className={`card ${!item.configured ? 'border-2 border-dashed border-gray-300 bg-gray-50' : ''}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${item.configured ? 'bg-green-100' : 'bg-gray-100'}`}>
                    <Monitor className={`w-5 h-5 ${item.configured ? 'text-green-600' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {item.configured ? item.screen!.name : `Hall ${item.hallNumber}`}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {item.configured ? hall.name : 'Not configured yet'}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  {item.configured && (
                    <button
                      onClick={() => openViewModal(item.screen!)}
                      className="text-gray-400 hover:text-blue-600"
                      title="View Seat Layout"
                    >
                      <Monitor className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => openModal(item.screen, item.hallNumber)}
                    className="text-gray-400 hover:text-primary-600"
                    title={item.configured ? 'Edit Hall' : 'Configure Hall'}
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  {item.configured && (
                    <button
                      onClick={() => handleDelete(item.screen!.id)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              
              {item.configured ? (
                <>
                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Hall #:</span>
                      <span className="font-medium">{item.screen!.screen_number}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Type:</span>
                      <span className="font-medium">{item.screen!.screen_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Layout:</span>
                      <span className="font-medium">{item.screen!.rows} × {item.screen!.columns}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Seats:</span>
                      <span className="font-medium">{item.screen!.total_seats}</span>
                    </div>
                  </div>

                  {item.screen!.seat_type_summary && Object.keys(item.screen!.seat_type_summary).length > 0 && (
                    <div className="border-t pt-3 mb-3">
                      <p className="text-xs font-medium text-gray-700 mb-2">Seat Distribution:</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {item.screen!.seat_type_summary.REGULAR && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Regular:</span>
                            <span className="font-medium">{item.screen!.seat_type_summary.REGULAR}</span>
                          </div>
                        )}
                        {item.screen!.seat_type_summary.VIP && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">VIP:</span>
                            <span className="font-medium">{item.screen!.seat_type_summary.VIP}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleGenerateSeats(item.screen!.id)}
                    className="w-full"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Generate Seats
                  </Button>
                </>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 text-sm mb-3">This hall needs to be configured</p>
                  <Button
                    size="sm"
                    onClick={() => openModal(undefined, item.hallNumber)}
                  >
                    Configure Hall {item.hallNumber}
                  </Button>
                </div>
              )}
            </div>
          ));
        })()}
        
        {!selectedArea && !selectedCinemaHall && allScreens && allScreens.length > 0 && allScreens.map((screen) => (
          <div key={screen.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Monitor className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{screen.name}</h3>
                  <p className="text-sm text-gray-600">{screen.cinema_hall_name}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => openModal(screen)}
                  className="text-gray-400 hover:text-primary-600"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(screen.id)}
                  className="text-gray-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Screen #:</span>
                <span className="font-medium">{screen.screen_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Type:</span>
                <span className="font-medium">{screen.screen_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Layout:</span>
                <span className="font-medium">{screen.rows} × {screen.columns}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Seats:</span>
                <span className="font-medium">{screen.total_seats}</span>
              </div>
            </div>

            {screen.seat_type_summary && Object.keys(screen.seat_type_summary).length > 0 && (
              <div className="border-t pt-3 mb-3">
                <p className="text-xs font-medium text-gray-700 mb-2">Seat Distribution:</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {screen.seat_type_summary.REGULAR && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Regular:</span>
                      <span className="font-medium">{screen.seat_type_summary.REGULAR}</span>
                    </div>
                  )}
                  {screen.seat_type_summary.VIP && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">VIP:</span>
                      <span className="font-medium">{screen.seat_type_summary.VIP}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleGenerateSeats(screen.id)}
              className="w-full"
            >
              <Play className="w-4 h-4 mr-2" />
              Generate Seats
            </Button>
          </div>
        ))}
      </div>

      {(selectedArea || selectedCinemaHall) && !selectedCinemaHall && (
        <div className="text-center py-12">
          <Monitor className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Select a cinema hall to configure</h3>
          <p className="text-gray-600 mb-4">Choose a cinema hall from the filter above to view and configure its halls</p>
        </div>
      )}
      
      {!selectedArea && !selectedCinemaHall && allScreens.length === 0 && (
        <div className="text-center py-12">
          <Monitor className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No screens configured yet</h3>
          <p className="text-gray-600 mb-4">Select an area and cinema hall to start configuring halls</p>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingScreen ? 'Edit Hall Configuration' : 'Configure Hall'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cinema Hall *
              </label>
              <select
                {...register('cinema_hall', { required: 'Cinema hall is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Cinema Hall</option>
                {cinemaHalls.map((hall) => (
                  <option key={hall.id} value={hall.id}>
                    {hall.name}
                  </option>
                ))}
              </select>
              {errors.cinema_hall && <p className="mt-1 text-sm text-red-600">{errors.cinema_hall.message as string}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hall Number *
              </label>
              <select
                {...register('screen_number', { required: 'Hall number is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                disabled={!selectedCinemaHallInForm}
              >
                <option value="">Select Hall Number</option>
                {selectedCinemaHallInForm && getAvailableScreenNumbers(parseInt(selectedCinemaHallInForm)).map((item) => (
                  <option 
                    key={item.number} 
                    value={item.number}
                    disabled={item.exists && (!editingScreen || editingScreen.screen_number !== item.number)}
                  >
                    Hall {item.number} {item.exists ? '(Already exists)' : ''}
                  </option>
                ))}
              </select>
              {errors.screen_number && <p className="mt-1 text-sm text-red-600">{errors.screen_number.message as string}</p>}
              {!selectedCinemaHallInForm && <p className="mt-1 text-xs text-gray-500">Select a cinema hall first</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Hall Name"
              {...register('name', { required: 'Name is required' })}
              error={errors.name?.message as string}
              placeholder="e.g., Hall 1, Audi 1"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Screen Type *
              </label>
              <select
                {...register('screen_type', { required: 'Screen type is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="2D">2D</option>
                <option value="3D">3D</option>
                <option value="IMAX">IMAX</option>
                <option value="4DX">4DX</option>
              </select>
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-medium text-gray-900 mb-3">Seating Layout Configuration</h4>
            <p className="text-sm text-gray-600 mb-3">
              Define the layout. Rows will be labeled A, B, C, etc.
            </p>
            <div className="grid grid-cols-3 gap-4">
              <Input
                label="Number of Rows"
                type="number"
                {...register('rows', { required: 'Rows is required', min: 1 })}
                error={errors.rows?.message as string}
                placeholder="10"
              />
              
              <Input
                label="Seats per Row"
                type="number"
                {...register('columns', { required: 'Seats per row is required', min: 1 })}
                error={errors.columns?.message as string}
                placeholder="15"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Seats
                </label>
                <div className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700 font-medium">
                  {(rows && columns) ? rows * columns : 0}
                </div>
              </div>
            </div>
            
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Section Size (Optional)
              </label>
              <p className="text-xs text-gray-500 mb-2">
                Enter a number to divide seats into sections of that size from left to right. Example: If you have 15 seats and enter "7", it creates: [7 seats] aisle [7 seats] aisle [1 seat].
              </p>
              <Input
                type="number"
                placeholder="e.g., 7"
                {...register('column_separation')}
              />
              <p className="mt-1 text-xs text-gray-500">
                Leave empty for continuous seating. Sections will be created from left to right until all seats are placed.
              </p>
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-medium text-gray-900 mb-2">Seat Type Distribution</h4>
            <p className="text-sm text-gray-600 mb-3">
              Specify which rows should have VIP seats. Use row letters separated by commas (e.g., "D,E,F"). Rows not specified will be regular seats.
            </p>
            
            <Input
              label="VIP Rows (Optional)"
              {...register('vip_rows')}
              placeholder="e.g., D,E,F"
            />
            <p className="mt-1 text-xs text-gray-500">Example: If you have 10 rows (A-J), enter "H,I,J" to make the last 3 rows VIP</p>
          </div>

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
              {editingScreen ? 'Update' : 'Create'} Screen
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Seat Layout Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={closeViewModal}
        title={viewingScreen ? `${viewingScreen.name} - Seat Layout Preview` : 'Seat Layout'}
        size="xl"
      >
        {viewingScreen && (
          <div className="space-y-6">
            {/* Active Special Offers Banner */}
            {viewingScreenOffers.length > 0 && (
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-xl border-2 border-orange-300">
                <div className="flex items-center mb-2">
                  <Gift className="w-5 h-5 text-orange-700 mr-2" />
                  <h4 className="text-sm font-semibold text-orange-900">🎉 Active Special Offers for this Cinema Hall</h4>
                </div>
                <div className="space-y-2">
                  {viewingScreenOffers.map((offer) => (
                    <div key={offer.id} className="bg-white px-4 py-3 rounded-lg border border-orange-200">
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-medium text-sm text-gray-900">{offer.name}</div>
                        <div className="text-sm font-bold text-orange-600">
                          {offer.discount_percentage}% OFF
                        </div>
                      </div>
                      <div className="text-xs text-gray-600">
                        {offer.offer_type === 'WEEKEND' && '📅 Weekend Special'}
                        {offer.offer_type === 'EARLY_BIRD' && '🌅 Early Bird'}
                        {offer.offer_type === 'HOLIDAY' && '🎊 Holiday Offer'}
                        {offer.offer_type === 'STUDENT' && '🎓 Student Discount'}
                        {offer.offer_type === 'SENIOR' && '👴 Senior Citizen'}
                        {offer.offer_type === 'GROUP' && '👥 Group Booking'}
                        {offer.offer_type === 'CUSTOM' && '✨ Special Event'}
                        {' • '}
                        {offer.applicable_seat_types === 'REGULAR,VIP' ? 'All Seats' : 'Regular Seats Only'}
                      </div>
                      {offer.description && (
                        <div className="text-xs text-gray-500 mt-1">{offer.description}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Active Shows Banner */}
            {viewingScreenShows.length > 0 && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border-2 border-green-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-green-900 mb-1">🎬 Active Shows in this Hall</h4>
                    <div className="flex flex-wrap gap-2">
                      {viewingScreenShows.map((show) => (
                        <div key={show.id} className="bg-white px-3 py-1 rounded-full text-xs font-medium text-green-800 border border-green-300">
                          {show.movie_title} - {show.show_date} at {show.show_time}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Header Info Card */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-5 rounded-xl border border-purple-200">
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-1">Hall Number</div>
                  <div className="text-lg font-bold text-purple-700">{viewingScreen.screen_number}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-1">Screen Type</div>
                  <div className="text-lg font-bold text-blue-700">{viewingScreen.screen_type}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-1">Total Seats</div>
                  <div className="text-lg font-bold text-green-700">{viewingScreen.total_seats}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-1">Layout</div>
                  <div className="text-lg font-bold text-orange-700">{viewingScreen.rows} × {viewingScreen.columns}</div>
                </div>
              </div>
            </div>

            {/* Screen indicator with curtains effect */}
            <div className="relative">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-gray-400 to-transparent"></div>
              <div className="text-center py-4 bg-gradient-to-b from-gray-100 to-gray-50">
                <div className="inline-block relative">
                  <div className="absolute inset-0 bg-gray-900 blur-sm opacity-20"></div>
                  <div className="relative bg-gradient-to-b from-gray-900 to-gray-700 text-white px-16 py-3 rounded-lg shadow-2xl">
                    <div className="text-xs tracking-widest mb-1">SCREEN</div>
                    <div className="h-1 bg-gradient-to-r from-transparent via-white to-transparent opacity-30"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Seat Layout */}
            <div className="overflow-x-auto">
              <div className="inline-block min-w-full">
                <div className="flex flex-col items-center space-y-2 p-6 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 rounded-2xl shadow-2xl">
                  {Array.from({ length: viewingScreen.rows }, (_, rowIndex) => {
                    const rowLetter = String.fromCharCode(65 + rowIndex); // A, B, C, etc.
                    const vipRowsList = viewingScreen.vip_rows ? viewingScreen.vip_rows.split(',').map(r => r.trim()) : [];
                    const isVipRow = vipRowsList.includes(rowLetter);
                    
                    // Parse column separation if provided
                    const columnSep = viewingScreen.column_separation;
                    const sections: number[] = [];
                    
                    if (columnSep) {
                      const sectionSize = parseInt(columnSep.toString());
                      let remainingSeats = viewingScreen.columns;
                      
                      while (remainingSeats > 0) {
                        if (remainingSeats >= sectionSize) {
                          sections.push(sectionSize);
                          remainingSeats -= sectionSize;
                        } else {
                          sections.push(remainingSeats);
                          remainingSeats = 0;
                        }
                      }
                    } else {
                      sections.push(viewingScreen.columns);
                    }
                    
                    return (
                      <div key={rowLetter} className="flex items-center space-x-3">
                        <span className="w-10 text-center text-sm font-bold text-gray-400 bg-gray-700 rounded px-2 py-1">{rowLetter}</span>
                        <div className="flex space-x-8">
                          {sections.map((sectionSize: number, sectionIndex: number) => {
                            const startSeat = sections.slice(0, sectionIndex).reduce((a: number, b: number) => a + b, 0);
                            return (
                              <div key={sectionIndex} className="flex space-x-1">
                                {Array.from({ length: sectionSize }, (_, colIndex) => {
                                  const seatType = isVipRow ? 'VIP' : 'Regular';
                                  let originalPrice = isVipRow 
                                    ? parseFloat(viewingScreenHall?.vip_seat_price || '0')
                                    : parseFloat(viewingScreenHall?.base_seat_price || '0');
                                  
                                  // Check for applicable special offers
                                  let discountedPrice = originalPrice;
                                  let hasDiscount = false;
                                  let applicableOfferName = '';
                                  
                                  if (viewingScreenOffers.length > 0) {
                                    // Check if offer applies to this seat type
                                    const applicableOffer = viewingScreenOffers.find(offer => {
                                      const seatTypeMatches = offer.applicable_seat_types === 'REGULAR,VIP' || 
                                        (offer.applicable_seat_types === 'REGULAR' && !isVipRow);
                                      
                                      // Check if offer is applicable today
                                      if (!seatTypeMatches) return false;
                                      
                                      if (offer.applicable_days) {
                                        const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
                                        const applicableDays = offer.applicable_days.split(',').map(d => d.trim());
                                        return applicableDays.includes(today);
                                      }
                                      
                                      // If no specific days, offer is always applicable
                                      return true;
                                    });
                                    
                                    if (applicableOffer) {
                                      const discount = parseFloat(applicableOffer.discount_percentage);
                                      discountedPrice = originalPrice - (originalPrice * discount / 100);
                                      hasDiscount = true;
                                      applicableOfferName = applicableOffer.name;
                                    }
                                  }
                                  
                                  const priceDisplay = hasDiscount 
                                    ? `Original: Rs. ${originalPrice.toFixed(2)}\nOffer Price: Rs. ${discountedPrice.toFixed(2)}\n(${applicableOfferName})`
                                    : `Price: Rs. ${originalPrice.toFixed(2)}`;
                                  
                                  return (
                                    <div
                                      key={colIndex}
                                      className={`w-9 h-9 rounded-t-xl flex items-center justify-center text-xs font-bold transition-all hover:scale-110 hover:shadow-lg cursor-pointer ${
                                        isVipRow
                                          ? 'bg-gradient-to-b from-yellow-300 to-yellow-500 text-yellow-900 border-2 border-yellow-600 shadow-yellow-500/50 shadow-md'
                                          : 'bg-gradient-to-b from-blue-400 to-blue-600 text-white border-2 border-blue-700 shadow-blue-500/50 shadow-md'
                                      } ${hasDiscount ? 'ring-2 ring-orange-400 ring-offset-1' : ''}`}
                                      title={`Seat ${rowLetter}${startSeat + colIndex + 1}\n${seatType} Seat\n${priceDisplay}`}
                                    >
                                      {startSeat + colIndex + 1}
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                        <span className="w-10 text-center text-sm font-bold text-gray-400 bg-gray-700 rounded px-2 py-1">{rowLetter}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="bg-white p-4 rounded-xl border-2 border-gray-200">
              <div className="flex justify-center items-center space-x-8">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 bg-gradient-to-b from-blue-400 to-blue-600 border-2 border-blue-700 rounded-t-xl shadow-md"></div>
                  <div>
                    <div className="text-sm font-semibold text-gray-800">Regular Seat</div>
                    <div className="text-xs text-gray-500">
                      {viewingScreenHall && (() => {
                        const basePrice = parseFloat(viewingScreenHall.base_seat_price);
                        const applicableOffer = viewingScreenOffers.find(offer => {
                          const seatTypeMatches = offer.applicable_seat_types === 'REGULAR,VIP' || offer.applicable_seat_types === 'REGULAR';
                          if (!seatTypeMatches) return false;
                          
                          if (offer.applicable_days) {
                            const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
                            const applicableDays = offer.applicable_days.split(',').map(d => d.trim());
                            return applicableDays.includes(today);
                          }
                          return true;
                        });
                        if (applicableOffer) {
                          const discount = parseFloat(applicableOffer.discount_percentage);
                          const discountedPrice = basePrice - (basePrice * discount / 100);
                          return (
                            <div>
                              <span className="line-through text-gray-400">Rs. {basePrice.toFixed(2)}</span>
                              <span className="ml-2 text-green-600 font-bold">Rs. {discountedPrice.toFixed(2)}</span>
                            </div>
                          );
                        }
                        return `Rs. ${viewingScreenHall.base_seat_price}`;
                      })()}
                    </div>
                  </div>
                </div>
                <div className="h-12 w-px bg-gray-300"></div>
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 bg-gradient-to-b from-yellow-300 to-yellow-500 border-2 border-yellow-600 rounded-t-xl shadow-md"></div>
                  <div>
                    <div className="text-sm font-semibold text-gray-800">VIP Seat</div>
                    <div className="text-xs text-gray-500">
                      {viewingScreenHall && (() => {
                        const vipPrice = parseFloat(viewingScreenHall.vip_seat_price);
                        const applicableOffer = viewingScreenOffers.find(offer => {
                          const seatTypeMatches = offer.applicable_seat_types === 'REGULAR,VIP';
                          if (!seatTypeMatches) return false;
                          
                          if (offer.applicable_days) {
                            const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
                            const applicableDays = offer.applicable_days.split(',').map(d => d.trim());
                            return applicableDays.includes(today);
                          }
                          return true;
                        });
                        if (applicableOffer) {
                          const discount = parseFloat(applicableOffer.discount_percentage);
                          const discountedPrice = vipPrice - (vipPrice * discount / 100);
                          return (
                            <div>
                              <span className="line-through text-gray-400">Rs. {vipPrice.toFixed(2)}</span>
                              <span className="ml-2 text-green-600 font-bold">Rs. {discountedPrice.toFixed(2)}</span>
                            </div>
                          );
                        }
                        return `Rs. ${viewingScreenHall.vip_seat_price}`;
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <div className="text-xs text-gray-500">
                💡 Hover over seats to see details
              </div>
              <Button variant="secondary" onClick={closeViewModal}>
                Close Preview
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
