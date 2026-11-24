import AdminSidebar from "@/admin/components/AdminSidebar"
import AdminHeader from "@/admin/components/AdminHeader"
import OverviewView from "@/admin/views/OverviewView"
import ProductsView from "@/admin/views/ProductsView"
import GalleryView from "@/admin/views/GalleryView"
import StudentWorkView from "@/admin/views/StudentWorkView"
import CoursesView from "@/admin/views/CoursesView"
import JournalView from "@/admin/views/JournalView"
import InquiriesView from "@/admin/views/InquiriesView"
import StaffView from "@/admin/views/StaffView"
import SubscribersView from "@/admin/views/SubscribersView"
import SettingsView from "@/admin/views/SettingsView"
import ProductModal from "@/admin/components/modals/ProductModal"
import GalleryModal from "@/admin/components/modals/GalleryModal"
import StudentWorkModal from "@/admin/components/modals/StudentWorkModal"
import CourseModal from "@/admin/components/modals/CourseModal"
import JournalModal from "@/admin/components/modals/JournalModal"
import InquiryModal from "@/admin/components/modals/InquiryModal"
import StaffModal from "@/admin/components/modals/StaffModal"
import FormStatusModal from "@/shared/components/FormStatusModal"
import ConfirmationModal from "@/admin/components/ConfirmationModal"
import { useAdmin } from "@/admin/context/AdminContext"

export default function Admin() {
  const {
    adminTheme,
    view,
    adminFeedback,
    setAdminFeedback,
    busyAction,
    pendingDeletion,
    setPendingDeletion,
    confirmPendingDeletion,
  } = useAdmin()

  return (
    <div
      className={
        adminTheme === "dark" ? "admin-shell admin-dark" : "admin-shell"
      }
    >
      <AdminSidebar />

      <main className="admin-main">
        <AdminHeader />

        <div className="admin-preview-note">
          Changes are saved in this browser for preview. Connect authentication,
          file storage and a database before production use.
        </div>

        {view === "overview" && <OverviewView />}
        {view === "products" && <ProductsView />}
        {view === "gallery" && <GalleryView />}
        {view === "student-work" && <StudentWorkView />}
        {view === "courses" && <CoursesView />}
        {view === "journal" && <JournalView />}
        {view === "inquiries" && <InquiriesView />}
        {view === "staff" && <StaffView />}
        {view === "subscribers" && <SubscribersView />}
        {view === "settings" && <SettingsView />}
      </main>

      <ProductModal />
      <GalleryModal />
      <StudentWorkModal />
      <CourseModal />
      <JournalModal />
      <InquiryModal />
      <StaffModal />
      {adminFeedback && (
        <FormStatusModal
          status={adminFeedback.status}
          label={
            adminFeedback.status === "success"
              ? "ADMIN ACTION COMPLETED"
              : "ADMIN ACTION FAILED"
          }
          title={adminFeedback.title}
          message={adminFeedback.message}
          actionLabel={
            adminFeedback.status === "success" ? "CONTINUE" : "TRY AGAIN"
          }
          onClose={() => setAdminFeedback(null)}
        />
      )}
      {pendingDeletion && (
        <ConfirmationModal
          title={pendingDeletion.title}
          message={pendingDeletion.message}
          confirmLabel={pendingDeletion.confirmLabel}
          busy={busyAction !== null}
          onConfirm={confirmPendingDeletion}
          onCancel={() => setPendingDeletion(null)}
        />
      )}
    </div>
  )
}
