import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  Home,
  Users,
  Calendar,
  BarChart3,
  Download,
  Menu,
  Bell,
  Search,
  ChevronRight,
  ChevronLeft,
  X,
} from "lucide-react";

export default function BirthdayCalendar() {
  const { data: user, loading } = useUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [birthdays, setBirthdays] = useState([]);
  const [loadingBirthdays, setLoadingBirthdays] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalBirthdays, setModalBirthdays] = useState([]);

  useEffect(() => {
    if (user) {
      fetchBirthdays();
    }
  }, [user, currentDate]);

  // Redirect to login if not authenticated
  if (!loading && !user) {
    if (typeof window !== "undefined") {
      window.location.href = "/account/signin";
    }
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  const fetchBirthdays = async () => {
    try {
      setLoadingBirthdays(true);
      const month = currentDate.getMonth() + 1; // JavaScript months are 0-indexed
      const response = await fetch(
        `/api/jemaat/birthdays?month=${month.toString().padStart(2, "0")}`,
      );
      if (response.ok) {
        const data = await response.json();
        setBirthdays(data.birthdays || []);
      }
    } catch (error) {
      console.error("Error fetching birthdays:", error);
    } finally {
      setLoadingBirthdays(false);
    }
  };

  const handleDateClick = (date) => {
    const day = date.getDate();
    const month = date.getMonth() + 1;

    const dayBirthdays = birthdays.filter(
      (b) => b.tgl === day && b.bln === month,
    );

    if (dayBirthdays.length > 0) {
      setModalBirthdays(dayBirthdays);
      setSelectedDate(date);
      setShowModal(true);
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );
  };

  const getMonthData = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayBirthdays = birthdays.filter(
        (b) => b.tgl === day && b.bln === month + 1,
      );

      days.push({
        date,
        day,
        birthdays: dayBirthdays,
      });
    }

    return days;
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const menuItems = [
    { icon: Home, label: "Dashboard", href: "/" },
    { icon: Users, label: "Data Jemaat", href: "/jemaat" },
    { icon: Calendar, label: "Kalender", href: "/calendar", active: true },
    { icon: BarChart3, label: "Statistik", href: "/statistics" },
    { icon: Download, label: "Download", href: "/download" },
  ];

  const days = getMonthData();

  return (
    <div className="min-h-screen bg-gray-50 font-inter">
      {/* Fixed left sidebar (desktop) */}
      <aside className="hidden md:flex flex-col w-64 border-r border-gray-200 fixed left-0 top-0 h-full z-20 bg-white">
        <div className="p-6">
          <h1 className="text-xl font-bold text-gray-800">Sistem Jemaat</h1>
        </div>
        <nav className="flex-1 px-4">
          {menuItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-2 text-sm font-medium transition-colors ${
                item.active
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </a>
          ))}
        </nav>
      </aside>

      {/* Top header bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-6 px-6 md:pl-72 h-16 border-b border-gray-200 bg-white">
        {/* Mobile menu button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden"
        >
          <Menu className="h-6 w-6 text-gray-600" />
        </button>

        {/* Search bar */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              placeholder="Search members..."
              className="w-full pl-10 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-0 focus:border-blue-500 focus:outline-none"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          </div>
        </div>

        {/* Right cluster */}
        <div className="flex items-center gap-4">
          <Bell className="h-5 w-5 text-gray-400 cursor-pointer" />
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
              <span className="text-white text-sm font-medium">
                {user?.name?.charAt(0) || user?.email?.charAt(0) || "U"}
              </span>
            </div>
            <span className="hidden sm:block text-sm text-gray-700">
              {user?.name || user?.email || "User"}
            </span>
            <a
              href="/account/logout"
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Logout
            </a>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="md:ml-64">
        {/* Breadcrumbs */}
        <nav className="px-6 md:px-8 pt-6 text-xs text-gray-400 space-x-2 flex items-center">
          <span>Dashboard</span>
          <ChevronRight className="h-3 w-3" />
          <span className="text-gray-500">Kalender Ulang Tahun</span>
        </nav>

        {/* Page heading */}
        <div className="px-6 md:px-8 pt-2">
          <h1 className="text-3xl font-semibold text-gray-700">
            Kalender Ulang Tahun
          </h1>
        </div>

        {/* Calendar */}
        <section className="px-6 md:px-8 pt-8 pb-8">
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            {/* Calendar Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <button
                onClick={handlePrevMonth}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ChevronLeft className="h-5 w-5 text-gray-600" />
              </button>

              <h2 className="text-xl font-semibold text-gray-800">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>

              <button
                onClick={handleNextMonth}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ChevronRight className="h-5 w-5 text-gray-600" />
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="p-6">
              {/* Day names header */}
              <div className="grid grid-cols-7 gap-1 mb-4">
                {dayNames.map((dayName) => (
                  <div
                    key={dayName}
                    className="p-3 text-center text-sm font-medium text-gray-600"
                  >
                    {dayName}
                  </div>
                ))}
              </div>

              {/* Calendar days */}
              {loadingBirthdays ? (
                <div className="h-64 flex items-center justify-center">
                  <div className="text-gray-500">Loading birthdays...</div>
                </div>
              ) : (
                <div className="grid grid-cols-7 gap-1">
                  {days.map((dayData, index) => {
                    if (!dayData) {
                      return <div key={index} className="p-3"></div>;
                    }

                    const { date, day, birthdays: dayBirthdays } = dayData;
                    const isToday =
                      date.toDateString() === new Date().toDateString();
                    const hasBirthdays = dayBirthdays.length > 0;

                    return (
                      <div
                        key={index}
                        onClick={() => handleDateClick(date)}
                        className={`
                          p-3 min-h-[80px] border border-gray-100 rounded-lg cursor-pointer transition-colors
                          ${isToday ? "bg-blue-50 border-blue-200" : "hover:bg-gray-50"}
                          ${hasBirthdays ? "bg-green-50 border-green-200" : ""}
                        `}
                      >
                        <div
                          className={`text-sm font-medium mb-1 ${
                            isToday
                              ? "text-blue-600"
                              : hasBirthdays
                                ? "text-green-700"
                                : "text-gray-700"
                          }`}
                        >
                          {day}
                        </div>

                        {dayBirthdays.length > 0 && (
                          <div className="space-y-1">
                            {dayBirthdays.slice(0, 2).map((birthday, idx) => (
                              <div
                                key={idx}
                                className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded truncate"
                                title={birthday.nama}
                              >
                                {birthday.nama}
                              </div>
                            ))}
                            {dayBirthdays.length > 2 && (
                              <div className="text-xs text-green-600 px-2">
                                +{dayBirthdays.length - 2} more
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Birthday Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Birthdays - {selectedDate?.toLocaleDateString()}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-3">
                {modalBirthdays.map((birthday, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <div className="font-medium text-gray-900">
                        {birthday.nama}
                      </div>
                      <div className="text-sm text-gray-500">
                        ID: {birthday.id}
                      </div>
                    </div>
                    <a
                      href={`/jemaat?edit=${birthday.id}`}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Details
                    </a>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowModal(false)}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-400"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-black/20"
            onClick={() => setSidebarOpen(false)}
          ></div>
          <aside className="absolute left-0 top-0 w-64 h-full bg-white border-r border-gray-200">
            <div className="p-6">
              <h1 className="text-xl font-bold text-gray-800">Sistem Jemaat</h1>
            </div>
            <nav className="px-4">
              {menuItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-2 text-sm font-medium transition-colors ${
                    item.active
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </a>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
}
