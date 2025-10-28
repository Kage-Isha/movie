'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Gift, Building2, Calendar, Percent, Tag } from 'lucide-react';
import { specialOffersAPI, cinemaHallsAPI, areasAPI, showsAPI } from '@/utils/api';
import { SpecialOffer, CinemaHall, Area, Show } from '@/types';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function SpecialOffersPage() {
  const [offers, setOffers] = useState<SpecialOffer[]>([]);
  const [allOffers, setAllOffers] = useState<SpecialOffer[]>([]);
  const [cinemaHalls, setCinemaHalls] = useState<CinemaHall[]>([]);
  const [allCinemaHalls, setAllCinemaHalls] = useState<CinemaHall[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [shows, setShows] = useState<Show[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [selectedCinemaHall, setSelectedCinemaHall] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<SpecialOffer | null>(null);
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();

  const selectedCinemaHallInForm = watch('cinema_hall');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [offersRes, hallsRes, areasRes, showsRes] = await Promise.all([
        specialOffersAPI.getAll(),
        cinemaHallsAPI.getAll(),
        areasAPI.getAll(),
        showsAPI.getAll()
      ]);
      
      const offersData = offersRes.data.results || offersRes.data;
      const hallsData = hallsRes.data.results || hallsRes.data;
      const areasData = areasRes.data.results || areasRes.data;
      const showsData = showsRes.data.results || showsRes.data;
      
      setAllOffers(Array.isArray(offersData) ? offersData : []);
      setOffers(Array.isArray(offersData) ? offersData : []);
      setAllCinemaHalls(Array.isArray(hallsData) ? hallsData : []);
      setCinemaHalls(Array.isArray(hallsData) ? hallsData : []);
      setAreas(Array.isArray(areasData) ? areasData : []);
      setShows(Array.isArray(showsData) ? showsData : []);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
      setAllOffers([]);
      setOffers([]);
      setAllCinemaHalls([]);
      setCinemaHalls([]);
      setAreas([]);
      setShows([]);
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
    } else {
      setCinemaHalls(allCinemaHalls);
    }
  }, [selectedArea, allCinemaHalls]);

  // Filter offers when filters change
  useEffect(() => {
    let filtered = allOffers;
    
    if (selectedCinemaHall) {
      filtered = filtered.filter(offer => offer.cinema_hall.toString() === selectedCinemaHall);
    } else if (selectedArea) {
      const hallIds = cinemaHalls.map(hall => hall.id);
      filtered = filtered.filter(offer => hallIds.includes(offer.cinema_hall));
    }
    
    setOffers(filtered);
  }, [selectedArea, selectedCinemaHall, allOffers, cinemaHalls]);

  const onSubmit = async (data: any) => {
    try {
      // Convert applicable_shows array if needed
      if (data.applicable_shows && typeof data.applicable_shows === 'string') {
        data.applicable_shows = data.applicable_shows.split(',').map((id: string) => parseInt(id.trim())).filter((id: number) => !isNaN(id));
      }

      // Handle lifetime offers
      if (data.is_lifetime) {
        // Set valid_from to now and valid_until to far future (100 years)
        const now = new Date();
        const farFuture = new Date();
        farFuture.setFullYear(farFuture.getFullYear() + 100);
        data.valid_from = now.toISOString();
        data.valid_until = farFuture.toISOString();
      } else if (!data.valid_until) {
        // If no valid_until, set to far future
        const farFuture = new Date();
        farFuture.setFullYear(farFuture.getFullYear() + 100);
        data.valid_until = farFuture.toISOString();
      }

      if (editingOffer) {
        await specialOffersAPI.update(editingOffer.id, data);
        toast.success('Special offer updated successfully');
      } else {
        await specialOffersAPI.create(data);
        toast.success('Special offer created successfully');
      }
      await fetchData();
      closeModal();
    } catch (error: any) {
      console.error('Error saving offer:', error);
      toast.error('Failed to save special offer');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this special offer?')) return;
    
    try {
      await specialOffersAPI.delete(id);
      toast.success('Special offer deleted successfully');
      await fetchData();
    } catch (error: any) {
      console.error('Error deleting offer:', error);
      toast.error('Failed to delete special offer');
    }
  };

  const openModal = (offer?: SpecialOffer, hallId?: number) => {
    if (offer) {
      setEditingOffer(offer);
      // Check if it's a lifetime offer based on valid_until date
      const isLifetimeOffer = new Date(offer.valid_until).getFullYear() > new Date().getFullYear() + 50;
      reset({
        ...offer,
        is_lifetime: isLifetimeOffer,
        valid_from: offer.valid_from ? new Date(offer.valid_from).toISOString().slice(0, 16) : '',
        valid_until: !isLifetimeOffer && offer.valid_until ? new Date(offer.valid_until).toISOString().slice(0, 16) : ''
      });
    } else {
      setEditingOffer(null);
      reset({ 
        is_active: true,
        offer_type: 'CUSTOM',
        min_tickets: 1,
        cinema_hall: hallId || '',
        applicable_seat_types: 'REGULAR',
        is_lifetime: false
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingOffer(null);
    reset({});
  };

  // Get active offers for a cinema hall
  const getHallOffers = (hallId: number) => {
    return allOffers.filter(offer => 
      offer.is_currently_valid && offer.cinema_hall === hallId
    );
  };

  // Calculate discounted price
  const calculateDiscountedPrice = (originalPrice: string, discountPercent: string) => {
    const price = parseFloat(originalPrice);
    const discount = parseFloat(discountPercent);
    return (price - (price * discount / 100)).toFixed(2);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Special Offers & Event Pricing</h1>
            <p className="text-gray-600 mt-1">Manage special pricing for events and promotional periods</p>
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

      {/* Cinema Halls with Pricing & Active Offers */}
      {(selectedArea || selectedCinemaHall) && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Cinema Halls - Seat Prices & Active Offers</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {cinemaHalls.map((hall) => {
              const hallOffers = getHallOffers(hall.id);
              return (
                <div key={hall.id} className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="bg-purple-100 p-2 rounded-lg">
                        <Building2 className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{hall.name}</h3>
                        <p className="text-sm text-gray-600">{hall.area_name}, Kathmandu</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Active Special Offers Banner */}
                  {hallOffers.length > 0 ? (
                    <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-3 rounded-lg border-2 border-orange-300 mb-3">
                      <div className="flex items-center mb-2">
                        <Gift className="w-4 h-4 text-orange-700 mr-2" />
                        <h4 className="text-sm font-semibold text-orange-900">🎉 Active Special Offers</h4>
                      </div>
                      <div className="space-y-2">
                        {hallOffers.map((offer) => (
                          <div key={offer.id} className="bg-white px-3 py-2 rounded-lg border border-orange-200">
                            <div className="flex items-center justify-between mb-1">
                              <div className="font-medium text-sm text-gray-900">{offer.name}</div>
                              <div className="text-xs font-bold text-orange-600">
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
                            </div>
                            {offer.applicable_days && (
                              <div className="text-xs text-gray-500 mt-1">
                                Valid: {offer.applicable_days}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 mb-3">
                      <p className="text-sm text-gray-500 text-center">No active special offers</p>
                    </div>
                  )}

                  {/* Regular Pricing */}
                  <div className="border-t pt-3 space-y-3">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="text-xs text-gray-600 mb-1">Seat Price</div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">Rs. {hall.base_seat_price}</span>
                        {hallOffers.length > 0 && (
                          <span className="text-sm text-green-600 font-medium">
                            → Rs. {calculateDiscountedPrice(hall.base_seat_price, hallOffers[0].discount_percentage)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <div className="text-xs text-gray-600 mb-1">VIP Seat Price</div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">Rs. {hall.vip_seat_price}</span>
                        {hallOffers.length > 0 && (
                          <span className="text-sm text-green-600 font-medium">
                            → Rs. {calculateDiscountedPrice(hall.vip_seat_price, hallOffers[0].discount_percentage)}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <Button
                      onClick={() => openModal(undefined, hall.id)}
                      className="w-full"
                      size="sm"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Special Offer
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* All Special Offers List */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">All Special Offers</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {offers.map((offer) => (
            <div key={offer.id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${offer.is_currently_valid ? 'bg-orange-100' : 'bg-gray-100'}`}>
                    <Gift className={`w-5 h-5 ${offer.is_currently_valid ? 'text-orange-600' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{offer.name}</h3>
                    <p className="text-sm text-gray-600">{offer.cinema_hall_name}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => openModal(offer)}
                    className="text-gray-400 hover:text-primary-600"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(offer.id)}
                    className="text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Discount:</span>
                  <span className="font-bold text-xl text-orange-600">
                    {offer.discount_percentage}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Type:</span>
                  <span className="font-medium">
                    {offer.offer_type.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Min Tickets:</span>
                  <span className="font-medium">{offer.min_tickets}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Applies to:</span>
                  <span className="font-medium text-xs">
                    {offer.applicable_seat_types === 'REGULAR,VIP' ? 'All Seats' : 'Regular Only'}
                  </span>
                </div>
                {offer.applicable_days && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Days:</span>
                    <span className="font-medium text-xs">{offer.applicable_days}</span>
                  </div>
                )}
              </div>

              {offer.description && (
                <p className="text-xs text-gray-600 mb-3 line-clamp-2">{offer.description}</p>
              )}

              <div className="border-t pt-3 space-y-1 text-xs text-gray-500">
                <div className="flex items-center">
                  <Calendar className="w-3 h-3 mr-1" />
                  {new Date(offer.valid_until).getFullYear() > new Date().getFullYear() + 50 
                    ? 'Lifetime Offer'
                    : `Valid: ${new Date(offer.valid_from).toLocaleDateString()} - ${new Date(offer.valid_until).toLocaleDateString()}`
                  }
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className={`text-xs px-2 py-1 rounded ${
                  offer.is_currently_valid 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {offer.is_currently_valid ? '✓ Active' : '✗ Inactive'}
                </span>
                {offer.is_applicable_today && (
                  <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-800">
                    📅 Valid Today
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {offers.length === 0 && (
          <div className="text-center py-12">
            <Gift className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No special offers found</h3>
            <p className="text-gray-600">Select an area and cinema hall above to create special offers</p>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingOffer ? 'Edit Special Offer' : 'Create Special Offer'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Offer Name"
            {...register('name', { required: 'Name is required' })}
            error={errors.name?.message as string}
            placeholder="e.g., Weekend Special Pricing"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              {...register('description', { required: 'Description is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
              placeholder="Describe the special offer..."
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message as string}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Offer Type *
              </label>
              <select
                {...register('offer_type', { required: 'Type is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="CUSTOM">Custom Event</option>
                <option value="WEEKEND">Weekend Special</option>
                <option value="EARLY_BIRD">Early Bird</option>
                <option value="HOLIDAY">Holiday Offer</option>
                <option value="STUDENT">Student Discount</option>
                <option value="SENIOR">Senior Citizen</option>
                <option value="GROUP">Group Booking</option>
              </select>
            </div>

            <Input
              label="Discount Percentage (%)"
              type="number"
              step="0.01"
              {...register('discount_percentage', { required: 'Discount is required', min: 0, max: 100 })}
              error={errors.discount_percentage?.message as string}
              placeholder="10"
            />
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
                  {hall.name} - {hall.area_name}
                </option>
              ))}
            </select>
            {errors.cinema_hall && <p className="mt-1 text-sm text-red-600">Cinema hall is required</p>}
          </div>

          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                {...register('is_lifetime')}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <label className="ml-2 text-sm text-gray-700">Lifetime Offer (No expiration)</label>
            </div>

            {!watch('is_lifetime') && (
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Valid From"
                  type="datetime-local"
                  {...register('valid_from', { required: !watch('is_lifetime') && 'Start date is required' })}
                  error={errors.valid_from?.message as string}
                />

                <Input
                  label="Valid Until (Optional)"
                  type="datetime-local"
                  {...register('valid_until')}
                  error={errors.valid_until?.message as string}
                />
              </div>
            )}
          </div>

          <Input
            label="Minimum Tickets Required"
            type="number"
            {...register('min_tickets', { required: 'Min tickets is required', min: 1 })}
            error={errors.min_tickets?.message as string}
            placeholder="1"
          />

          <Input
            label="Applicable Days (Optional)"
            {...register('applicable_days')}
            placeholder="e.g., Monday,Tuesday,Saturday"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Applicable Seat Types *
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  {...register('applicable_seat_types', { required: 'Please select seat type' })}
                  value="REGULAR"
                  className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">Regular Seats Only</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  {...register('applicable_seat_types', { required: 'Please select seat type' })}
                  value="REGULAR,VIP"
                  className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">Both Regular & VIP Seats</span>
              </label>
            </div>
            {errors.applicable_seat_types && <p className="mt-1 text-sm text-red-600">{errors.applicable_seat_types.message as string}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Terms & Conditions (Optional)
            </label>
            <textarea
              {...register('terms_and_conditions')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={2}
              placeholder="Enter terms and conditions..."
            />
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
              {editingOffer ? 'Update' : 'Create'} Offer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
