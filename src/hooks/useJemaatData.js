import { useState, useEffect } from "react";

export function useJemaatData(
  user,
  currentPage,
  searchTerm,
  sektorFilter,
  sortField,
  sortDirection,
) {
  const [jemaatData, setJemaatData] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [totalPages, setTotalPages] = useState(1);

  const fetchJemaatData = async () => {
    try {
      setLoadingData(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 10,
        search: searchTerm,
        sektor: sektorFilter,
        sort: `${sortField}:${sortDirection}`,
      });

      const response = await fetch(`/api/jemaat?${params}`);
      if (response.ok) {
        const data = await response.json();
        setJemaatData(data.members || []);
        setTotalPages(data.totalPages || 1);
      }
    } catch (error) {
      console.error("Error fetching jemaat data:", error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchJemaatData();
    }
  }, [user, currentPage, searchTerm, sektorFilter, sortField, sortDirection]);

  return { jemaatData, loadingData, totalPages, fetchJemaatData };
}
