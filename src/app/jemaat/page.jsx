import { useState } from "react";
import useUser from "@/utils/useUser";
import { useJemaatData } from "@/hooks/useJemaatData";
import { useMemberForm } from "@/hooks/useMemberForm";
import { Sidebar } from "@/components/Jemaat/Sidebar";
import { MobileSidebar } from "@/components/Jemaat/MobileSidebar";
import { Header } from "@/components/Jemaat/Header";
import { Breadcrumbs } from "@/components/Jemaat/Breadcrumbs";
import { PageHeader } from "@/components/Jemaat/PageHeader";
import { SectorFilter } from "@/components/Jemaat/SectorFilter";
import { MembersTable } from "@/components/Jemaat/MembersTable";
import { Pagination } from "@/components/Jemaat/Pagination";
import { MemberFormModal } from "@/components/Jemaat/MemberFormModal";
import { ImportModal } from "@/components/Jemaat/ImportModal";

export default function DataJemaat() {
  const { data: user, loading } = useUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sektorFilter, setSektorFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState("nama");
  const [sortDirection, setSortDirection] = useState("asc");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [showImportModal, setShowImportModal] = useState(false);

  const { jemaatData, loadingData, totalPages, fetchJemaatData } =
    useJemaatData(
      user,
      currentPage,
      searchTerm,
      sektorFilter,
      sortField,
      sortDirection,
    );

  const { formData, setFormData, resetForm } = useMemberForm(editingMember);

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

  const handleSubmit = async () => {
    try {
      const method = editingMember ? "PUT" : "POST";
      const url = editingMember
        ? `/api/jemaat/${editingMember.id}`
        : "/api/jemaat";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchJemaatData();
        setShowModal(false);
        setEditingMember(null);
        resetForm();
      } else {
        const errorData = await response.json();
        alert(errorData.error || "An error occurred");
      }
    } catch (error) {
      console.error("Error saving member:", error);
      alert("An error occurred while saving the member");
    }
  };

  const handleEdit = (member) => {
    setEditingMember(member);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this member?")) {
      try {
        const response = await fetch(`/api/jemaat/${id}`, {
          method: "DELETE",
        });
        if (response.ok) {
          await fetchJemaatData();
        }
      } catch (error) {
        console.error("Error deleting member:", error);
      }
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedMembers(jemaatData.map((m) => m.id));
    } else {
      setSelectedMembers([]);
    }
  };

  const handleSelectMember = (id, checked) => {
    if (checked) {
      setSelectedMembers([...selectedMembers, id]);
    } else {
      setSelectedMembers(selectedMembers.filter((memberId) => memberId !== id));
    }
  };

  const handleAddMember = () => {
    setEditingMember(null);
    resetForm();
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingMember(null);
    resetForm();
  };

  return (
    <div className="min-h-screen bg-gray-50 font-inter">
      <Sidebar />

      <Header
        user={user}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
      />

      <main className="md:ml-64">
        <Breadcrumbs />

        <PageHeader
          onAddMember={handleAddMember}
          onImport={() => setShowImportModal(true)}
        />

        <section className="px-6 md:px-8 pt-6">
          <SectorFilter value={sektorFilter} onChange={setSektorFilter} />

          <MembersTable
            members={jemaatData}
            loading={loadingData}
            selectedMembers={selectedMembers}
            onSelectAll={handleSelectAll}
            onSelectMember={handleSelectMember}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </section>
      </main>

      <MemberFormModal
        isOpen={showModal}
        editingMember={editingMember}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        onClose={handleCloseModal}
      />

      {showImportModal && (
        <ImportModal
          onClose={() => setShowImportModal(false)}
          onSuccess={() => {
            setShowImportModal(false);
            fetchJemaatData();
          }}
        />
      )}

      <MobileSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
    </div>
  );
}
