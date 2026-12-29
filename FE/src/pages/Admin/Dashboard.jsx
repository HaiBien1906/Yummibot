import React, { useState } from 'react';
import AdminLayout from '../../components/Admin/AdminLayout';
import UsersManagement from './Users';
import PostsManagement from './Posts';
import TagsManagement from './Tags';
import Analytics from './Analytics';
import SliderManagement from './Slider';

const AdminDashboard = () => {
  const [activePage, setActivePage] = useState('users');

  const renderPage = () => {
    switch (activePage) {
      case 'users':
        return <UsersManagement />;
      case 'posts':
        return <PostsManagement />;
      case 'tags':
        return <TagsManagement />;
      case 'analytics':
        return <Analytics />;
      case 'slider':
        return <SliderManagement />;
      case 'home':
        // Chuyển về trang chủ user
        window.location.href = '/';
        return null;
      default:
        return <UsersManagement />;
    }
  };

  return (
    <AdminLayout activePage={activePage} onPageChange={setActivePage}>
      {renderPage()}
    </AdminLayout>
  );
};

export default AdminDashboard;