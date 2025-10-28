'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, MapPin } from 'lucide-react';
import { areasAPI } from '@/utils/api';
import { Area } from '@/types';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function AreasPage() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<Area | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchAreas();
  }, []);

  const fetchAreas = async () => {
    try {
      setLoading(true);
      console.log('Fetching areas...');
      const response = await areasAPI.getAll();
      console.log('Areas response:', response);
      console.log('Areas data:', response.data);
      console.log('Is array?', Array.isArray(response.data));
      
      // Handle both paginated and non-paginated responses
      const areasData = response.data.results || response.data;
      console.log('Setting areas:', areasData);
      setAreas(Array.isArray(areasData) ? areasData : []);
    } catch (error: any) {
      console.error('Error fetching areas:', error);
      console.error('Error details:', error.response);
      const message = error.response?.data?.message || error.message || 'Failed to fetch areas';
      toast.error(message);
      setAreas([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      console.log('Submitting area data:', data);
      if (editingArea) {
        await areasAPI.update(editingArea.id, data);
        toast.success('Area updated successfully');
      } else {
        await areasAPI.create(data);
        toast.success('Area created successfully');
      }
      await fetchAreas();
      closeModal();
    } catch (error: any) {
      console.error('Error saving area:', error);
      console.error('Error response:', error.response?.data);
      const message = error.response?.data?.name?.[0] || 
                      error.response?.data?.detail || 
                      error.response?.data?.message || 
                      error.message || 
                      'Failed to save area';
      toast.error(message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this area?')) return;
    
    try {
      await areasAPI.delete(id);
      toast.success('Area deleted successfully');
      await fetchAreas();
    } catch (error: any) {
      console.error('Error deleting area:', error);
      const message = error.response?.data?.message || error.message || 'Failed to delete area. It may have associated cinema halls.';
      toast.error(message);
    }
  };

  const openModal = (area?: Area) => {
    if (area) {
      setEditingArea(area);
      reset(area);
    } else {
      setEditingArea(null);
      reset({});
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingArea(null);
    reset({});
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Areas</h1>
          <p className="text-gray-600 mt-1">Manage geographical areas for cinema halls</p>
        </div>
        <Button onClick={() => openModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Area
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {areas && areas.length > 0 && areas.map((area) => (
          <div key={area.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <MapPin className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{area.name}</h3>
                  <p className="text-sm text-gray-600">Kathmandu, Nepal</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => openModal(area)}
                  className="text-gray-400 hover:text-primary-600"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(area.id)}
                  className="text-gray-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Pincode:</span>
                <span className="font-medium">44600</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Cinema Halls:</span>
                <span className="font-medium">{area.cinema_halls_count}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`font-medium ${area.is_active ? 'text-green-600' : 'text-red-600'}`}>
                  {area.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {areas.length === 0 && (
        <div className="text-center py-12">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No areas found</h3>
          <p className="text-gray-600 mb-4">Get started by creating your first area</p>
          <Button onClick={() => openModal()}>
            <Plus className="w-4 h-4 mr-2" />
            Add Area
          </Button>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingArea ? 'Edit Area' : 'Add New Area'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <p className="text-sm text-blue-800">
              <strong>Location:</strong> Kathmandu District, Nepal (Pincode: 44600)
            </p>
          </div>

          <Input
            label="Area Name"
            {...register('name', { required: 'Name is required' })}
            error={errors.name?.message as string}
            placeholder="e.g., Thamel, Durbar Marg, New Baneshwor"
          />
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description (Optional)
            </label>
            <textarea
              {...register('description')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
              placeholder="Area description..."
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
              {editingArea ? 'Update' : 'Create'} Area
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
