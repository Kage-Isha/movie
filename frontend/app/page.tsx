'use client';

import { Film, MapPin, Monitor, Ticket, Tag, Gift } from 'lucide-react';
import Link from 'next/link';

const dashboardCards = [
  {
    title: 'Areas',
    description: 'Manage geographical areas',
    icon: MapPin,
    href: '/areas',
    color: 'bg-blue-500',
  },
  {
    title: 'Cinema Halls',
    description: 'Manage cinema halls and pricing',
    icon: Monitor,
    href: '/cinema-halls',
    color: 'bg-purple-500',
  },
  {
    title: 'Screens/Halls',
    description: 'Configure screens and seat layouts',
    icon: Monitor,
    href: '/screens',
    color: 'bg-green-500',
  },
  {
    title: 'Movies',
    description: 'Manage movie catalog',
    icon: Film,
    href: '/movies',
    color: 'bg-red-500',
  },
  {
    title: 'Shows',
    description: 'Schedule and manage shows',
    icon: Ticket,
    href: '/shows',
    color: 'bg-yellow-500',
  },
  {
    title: 'Bookings',
    description: 'View and manage bookings',
    icon: Ticket,
    href: '/bookings',
    color: 'bg-indigo-500',
  },
  {
    title: 'Discounts',
    description: 'Create and manage discounts',
    icon: Tag,
    href: '/discounts',
    color: 'bg-pink-500',
  },
  {
    title: 'Special Offers',
    description: 'Promotional offers and deals',
    icon: Gift,
    href: '/special-offers',
    color: 'bg-orange-500',
  },
];

export default function Home() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Cinema Hall Booking Admin Panel</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardCards && dashboardCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="card hover:shadow-md transition-shadow cursor-pointer group"
            >
              <div className="flex items-start space-x-4">
                <div className={`${card.color} p-3 rounded-lg text-white`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">{card.description}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Quick Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Areas</span>
              <span className="font-semibold">-</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Active Cinema Halls</span>
              <span className="font-semibold">-</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Screens</span>
              <span className="font-semibold">-</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <p className="text-sm text-gray-600">No recent activity</p>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Active Offers</h3>
          <p className="text-sm text-gray-600">No active offers</p>
        </div>
      </div>
    </div>
  );
}
