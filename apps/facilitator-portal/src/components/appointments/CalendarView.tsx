'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { TimeSlot } from '@/types/appointment';

interface CalendarViewProps {
  doctorId: string;
  onSlotSelect: (date: string, time: string) => void;
  selectedSlot?: { date: string; time: string };
  getAvailableSlots: (doctorId: string, date: string) => Promise<TimeSlot[]>;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  doctorId,
  onSlotSelect,
  selectedSlot,
  getAvailableSlots,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  // Generate calendar days for current month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];

    // Add empty slots for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add all days in month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const days = getDaysInMonth(currentDate);
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const handleDateSelect = async (date: Date) => {
    setSelectedDate(date);
    setIsLoadingSlots(true);

    try {
      const dateStr = date.toISOString().split('T')[0];
      const slots = await getAvailableSlots(doctorId, dateStr);
      setAvailableSlots(slots);
    } catch (error) {
      console.error('Failed to fetch slots:', error);
      setAvailableSlots([]);
    } finally {
      setIsLoadingSlots(false);
    }
  };

  const handleSlotSelect = (time: string) => {
    if (selectedDate) {
      const dateStr = selectedDate.toISOString().split('T')[0];
      onSlotSelect(dateStr, time);
    }
  };

  const isDateDisabled = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const isDateSelected = (date: Date) => {
    return selectedDate?.toDateString() === date.toDateString();
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <CalendarIcon className="w-5 h-5" />
          Select Date & Time
        </h3>
      </div>

      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={handlePreviousMonth}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h4 className="text-base font-medium">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h4>
        <button
          type="button"
          onClick={handleNextMonth}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mb-4">
        {/* Day headers */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
            {day}
          </div>
        ))}

        {/* Calendar days */}
        {days.map((day, index) => (
          <div key={index} className="aspect-square">
            {day ? (
              <button
                type="button"
                onClick={() => !isDateDisabled(day) && handleDateSelect(day)}
                disabled={isDateDisabled(day)}
                className={`w-full h-full rounded-md text-sm font-medium transition-colors ${
                  isDateDisabled(day)
                    ? 'text-gray-300 cursor-not-allowed'
                    : isDateSelected(day)
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {day.getDate()}
              </button>
            ) : (
              <div />
            )}
          </div>
        ))}
      </div>

      {/* Time Slots */}
      {selectedDate && (
        <div className="border-t border-gray-200 pt-4">
          <h5 className="text-sm font-medium text-gray-700 mb-3">Available Time Slots</h5>

          {isLoadingSlots ? (
            <div className="text-center py-8 text-gray-500">Loading available slots...</div>
          ) : availableSlots.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No available slots for this date</div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {availableSlots.map((slot) => {
                const isSelected =
                  selectedSlot?.date === selectedDate.toISOString().split('T')[0] &&
                  selectedSlot?.time === slot.time;

                return (
                  <button
                    key={slot.time}
                    type="button"
                    onClick={() => handleSlotSelect(slot.time)}
                    disabled={!slot.available}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      !slot.available
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : isSelected
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-primary-100 hover:text-primary-700'
                    }`}
                  >
                    {slot.time}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
