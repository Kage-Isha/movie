'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Building2 } from 'lucide-react';
import { cinemaHallsAPI, areasAPI } from '@/utils/api';
import { CinemaHall, Area } from '@/types';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function CinemaHallsPage() {
  const [cinemaHalls, setCinemaHalls] = useState<CinemaHall[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHall, setEditingHall] = useState<CinemaHall | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [hallsRes, areasRes] = await Promise.all([
        cinemaHallsAPI.getAll(),
        areasAPI.getAll()
      ]);
      
      console.log('Raw halls response:', hallsRes.data);
      console.log('Raw areas response:', areasRes.data);
      
      // Handle both paginated and non-paginated responses
      const hallsData = hallsRes.data.results || hallsRes.data;
      const areasData = areasRes.data.results || areasRes.data;
      
      console.log('Processed halls data:', hallsData);
      console.log('Processed areas data:', areasData);
      console.log('Is hallsData array?', Array.isArray(hallsData));
      console.log('Is areasData array?', Array.isArray(areasData));
      
      setCinemaHalls(Array.isArray(hallsData) ? hallsData : []);
      setAreas(Array.isArray(areasData) ? areasData : []);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      const message = error.response?.data?.message || error.message || 'Failed to fetch data';
      toast.error(message);
      // Set empty arrays on error to prevent map errors
      setCinemaHalls([]);
      setAreas([]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      if (editingHall) {
        await cinemaHallsAPI.update(editingHall.id, data);
        toast.success('Cinema hall updated successfully');
      } else {
        await cinemaHallsAPI.create(data);
        toast.success('Cinema hall created successfully');
      }
      await fetchData();
      closeModal();
    } catch (error: any) {
      console.error('Error saving cinema hall:', error);
      const message = error.response?.data?.message || error.message || 'Failed to save cinema hall';
      toast.error(message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this cinema hall?')) return;
    
    try {
      await cinemaHallsAPI.delete(id);
      toast.success('Cinema hall deleted successfully');
      await fetchData();
    } catch (error: any) {
      console.error('Error deleting cinema hall:', error);
      const message = error.response?.data?.message || error.message || 'Failed to delete cinema hall. It may have associated screens.';
      toast.error(message);
    }
  };

  const openModal = (hall?: CinemaHall) => {
    if (hall) {
      setEditingHall(hall);
      reset(hall);
    } else {
      setEditingHall(null);
      reset({ is_active: true });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingHall(null);
    reset({});
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cinema Halls</h1>
          <p className="text-gray-600 mt-1">Manage cinema halls and pricing</p>
        </div>
        <Button onClick={() => openModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Cinema Hall
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {cinemaHalls && cinemaHalls.length > 0 && cinemaHalls.map((hall) => (
          <div key={hall.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <Building2 className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{hall.name}</h3>
                  <p className="text-sm text-gray-600">{hall.area_name}, {hall.area_city}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => openModal(hall)}
                  className="text-gray-400 hover:text-primary-600"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(hall.id)}
                  className="text-gray-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-2 text-sm mb-4">
              <div className="flex space-x-4">
                <span className="text-gray-600">📞 {hall.phone}</span>
                <span className="text-gray-600">✉️ {hall.email}</span>
              </div>
            </div>

            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Screens:</span>
                <span className="font-medium">{hall.screens_count}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Base Price:</span>
                <span className="font-medium">Rs. {hall.base_seat_price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">VIP Price:</span>
                <span className="font-medium">Rs. {hall.vip_seat_price}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {cinemaHalls.length === 0 && (
        <div className="text-center py-12">
          <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No cinema halls found</h3>
          <p className="text-gray-600 mb-4">Get started by creating your first cinema hall</p>
          <Button onClick={() => openModal()}>
            <Plus className="w-4 h-4 mr-2" />
            Add Cinema Hall
          </Button>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingHall ? 'Edit Cinema Hall' : 'Add New Cinema Hall'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Cinema Hall Name"
              {...register('name', { required: 'Name is required' })}
              error={errors.name?.message as string}
              placeholder="e.g., QFX Cinemas"
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Area *
              </label>
              <select
                {...register('area', { required: 'Area is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Area</option>
                {areas && areas.length > 0 && areas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}, Kathmandu
                  </option>
                ))}
              </select>
              {errors.area && <p className="mt-1 text-sm text-red-600">{errors.area.message as string}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Phone"
              {...register('phone', { required: 'Phone is required' })}
              error={errors.phone?.message as string}
              placeholder="01-4444444"
            />
            
            <Input
              label="Email"
              type="email"
              {...register('email', { required: 'Email is required' })}
              error={errors.email?.message as string}
              placeholder="info@cinema.com"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Total Halls"
              type="number"
              {...register('total_halls', { required: 'Total halls is required', min: 1 })}
              error={errors.total_halls?.message as string}
              placeholder="5"
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Facilities
              </label>
              <select
                {...register('facilities')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Facility</option>
                <option value="FOOD_COURT">Food Court</option>
                <option value="FOOD_COURT_PARKING">Food Court with Parking</option>
              </select>
            </div>
          </div>

          <div>
            <Input
              label="Extra Facilities (Optional)"
              {...register('extra_facilities')}
              placeholder="e.g., 3D, IMAX, Dolby Atmos"
            />
            <p className="mt-1 text-xs text-gray-500">Add any additional facilities separated by commas</p>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-medium text-gray-900 mb-3">Default Seat Pricing</h4>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Base Seat Price (Rs.)"
                type="number"
                step="0.01"
                {...register('base_seat_price', { required: 'Base price is required', min: 0 })}
                error={errors.base_seat_price?.message as string}
                placeholder="250.00"
              />
              
              <Input
                label="VIP Seat Price (Rs.)"
                type="number"
                step="0.01"
                {...register('vip_seat_price', { required: 'VIP price is required', min: 0 })}
                error={errors.vip_seat_price?.message as string}
                placeholder="600.00"
              />
            </div>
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
              {editingHall ? 'Update' : 'Create'} Cinema Hall
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
