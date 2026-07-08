import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Lock, 
  PenTool, 
  ExternalLink, 
  X, 
  LogIn, 
  UserPlus, 
  User, 
  Calendar, 
  Cpu, 
  Check, 
  AlertCircle,
  Search,
  Home,
  Tv,
  Store,
  Users,
  Gamepad2,
  Bookmark,
  History,
  Image as ImageIcon,
  Video,
  Smile,
  MessageSquare,
  ThumbsUp,
  Share2,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  ListOrdered,
  Table as TableIcon,
  Globe,
  Palette,
  Edit3,
  Trash2,
  Camera,
  Save
} from 'lucide-react';
import './App.css';

const API_BASE = 'http://localhost:8080/api';

function App() {
  // App States
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null); // 'login', 'register', 'createPost', or null
  const [toasts, setToasts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Custom navigation state
  const [view, setView] = useState('feed'); // 'feed' or 'profile'

  // Custom User Profile customization states (LinkedIn-like)
  const [profileBio, setProfileBio] = useState('Hãy chia sẻ một chút về lĩnh vực nghiên cứu của bạn...');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [profileCover, setProfileCover] = useState('');
  const [profileName, setProfileName] = useState('');
  const [isEditingProfileText, setIsEditingProfileText] = useState(false);
  const [tempBio, setTempBio] = useState('');
  const [tempName, setTempName] = useState('');

  // Detailed view & edit states
  const [activePostDetail, setActivePostDetail] = useState(null);
  const [summarizingPostId, setSummarizingPostId] = useState(null);
  const [editingPost, setEditingPost] = useState(null); // post being edited

  // Form States
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [regForm, setRegForm] = useState({
    username: '',
    fullName: '',
    email: '',
    password: ''
  });
  const [regErrors, setRegErrors] = useState({});
  const [regGeneralError, setRegGeneralError] = useState('');

  const [postTitle, setPostTitle] = useState('');
  const [postSubmitting, setPostSubmitting] = useState(false);

  // Editor Ref for Uncontrolled rich text input
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);

  // Fetch posts on mount
  useEffect(() => {
    fetchPosts();
  }, []);

  // Sync profile details when user changes
  useEffect(() => {
    if (user) {
      setProfileBio(user.bio || 'Hãy chia sẻ một chút về lĩnh vực nghiên cứu của bạn...');
      setProfileAvatar(user.avatar || '');
      setProfileCover(user.coverPhoto || '');
      setProfileName(user.fullName || user.username);
    }
  }, [user]);

  const fetchPosts = async () => {
    setPostsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/posts`);
      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      } else {
        showToast('Không thể tải dữ liệu bài viết từ máy chủ.', 'error');
      }
    } catch (e) {
      showToast('Không thể kết nối đến máy chủ API.', 'error');
    } finally {
      setPostsLoading(false);
    }
  };

  // Toast Helper
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Login handler
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    try {
      const response = await fetch(`${API_BASE}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword })
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data);
        localStorage.setItem('user', JSON.stringify(data));
        showToast(`Đăng nhập thành công! Chào ${data.fullName || data.username}`, 'success');
        setActiveModal(null);
        setLoginUsername('');
        setLoginPassword('');
      } else {
        const err = await response.json();
        setLoginError(err.message || 'Tên đăng nhập hoặc mật khẩu không đúng.');
      }
    } catch (e) {
      showToast('Không thể kết nối đến máy chủ.', 'error');
    }
  };

  // Register handler
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegErrors({});
    setRegGeneralError('');

    let hasError = false;
    const errors = {};

    // Validate client-side
    if (!regForm.username.trim()) {
      errors.username = 'Tên đăng nhập không được để trống';
      hasError = true;
    } else if (regForm.username.trim().length < 3 || regForm.username.trim().length > 50) {
      errors.username = 'Tên đăng nhập phải dài từ 3 đến 50 ký tự';
      hasError = true;
    }

    if (!regForm.fullName.trim()) {
      errors.fullName = 'Họ tên không được để trống';
      hasError = true;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regForm.email.trim()) {
      errors.email = 'Email không được để trống';
      hasError = true;
    } else if (!emailRegex.test(regForm.email.trim())) {
      errors.email = 'Email không đúng định dạng';
      hasError = true;
    }

    if (!regForm.password) {
      errors.password = 'Mật khẩu không được để trống';
      hasError = true;
    } else if (regForm.password.length < 6) {
      errors.password = 'Mật khẩu phải chứa ít nhất 6 ký tự';
      hasError = true;
    }

    if (hasError) {
      setRegErrors(errors);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regForm)
      });

      if (response.ok) {
        showToast('Đăng ký thành công! Vui lòng đăng nhập.', 'success');
        setRegForm({ username: '', fullName: '', email: '', password: '' });
        setActiveModal('login');
      } else {
        const errs = await response.json();
        if (typeof errs === 'object') {
          setRegErrors(errs);
          if (errs.message) setRegGeneralError(errs.message);
        } else {
          showToast('Đăng ký thất bại. Tên đăng nhập hoặc Email có thể đã tồn tại.', 'error');
        }
      }
    } catch (e) {
      showToast('Không thể kết nối đến máy chủ.', 'error');
    }
  };

  // Logout handler
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setView('feed'); // Go back to feed on logout
    showToast('Đăng xuất thành công.', 'success');
  };

  // Pre-fill editable content when editing post is opened
  useEffect(() => {
    if (activeModal === 'createPost' && editorRef.current) {
      if (editingPost) {
        editorRef.current.innerHTML = editingPost.content;
        setPostTitle(editingPost.title);
      } else {
        editorRef.current.innerHTML = '';
        setPostTitle('');
      }
    }
  }, [activeModal, editingPost]);

  // Create or Edit Post handler
  const handleCreateOrEditPost = async (e) => {
    e.preventDefault();
    if (!user) return;

    // Get HTML content from editable editorRef
    const contentHtml = editorRef.current ? editorRef.current.innerHTML : '';
    
    // Simple validation
    if (!contentHtml.trim() || contentHtml === '<br>' || contentHtml === '<div><br></div>') {
      showToast('Nội dung bài viết không được để trống!', 'error');
      return;
    }

    setPostSubmitting(true);
    try {
      let url = `${API_BASE}/posts`;
      let method = 'POST';

      if (editingPost) {
        url = `${API_BASE}/posts/${editingPost.id}`;
        method = 'PUT';
      }

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ title: postTitle, content: contentHtml })
      });

      if (response.ok) {
        showToast(editingPost ? 'Cập nhật bài viết thành công!' : 'Đăng bài viết mới thành công!', 'success');
        setPostTitle('');
        if (editorRef.current) {
          editorRef.current.innerHTML = '';
        }
        setEditingPost(null);
        setActiveModal(null);
        fetchPosts();
      } else {
        showToast(editingPost ? 'Không thể cập nhật bài viết.' : 'Có lỗi xảy ra khi tạo bài viết.', 'error');
      }
    } catch (e) {
      showToast('Không thể kết nối đến máy chủ.', 'error');
    } finally {
      setPostSubmitting(false);
    }
  };

  // Delete Post handler
  const handleDeletePost = async (e, postId) => {
    e.stopPropagation(); // Avoid triggering card detailed view modal
    if (!user) return;

    if (!window.confirm('Bạn có chắc chắn muốn xóa bài viết này không? Thao tác này không thể hoàn tác.')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });

      if (response.ok) {
        showToast('Xóa bài viết thành công!', 'success');
        fetchPosts();
        if (activePostDetail && activePostDetail.id === postId) {
          setActivePostDetail(null);
        }
      } else {
        showToast('Không thể xóa bài viết này. Có thể bạn không phải chủ bài viết.', 'error');
      }
    } catch (e) {
      showToast('Không thể kết nối đến máy chủ.', 'error');
    }
  };

  // Trigger post editing
  const handleStartEditPost = (e, post) => {
    e.stopPropagation(); // Avoid triggering card detailed view
    setEditingPost(post);
    setActiveModal('createPost');
  };

  // WYSIWYG Editor Actions
  const runEditorCommand = (command, value = null) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(command, false, value);
  };

  // Insert Table Action
  const handleInsertTable = () => {
    const rows = prompt('Nhập số dòng của bảng:', '3');
    const cols = prompt('Nhập số cột của bảng:', '3');
    if (!rows || !cols) return;
    
    let tableHtml = '<table style="width: 100%; border-collapse: collapse; margin: 16px 0;" border="1">';
    tableHtml += '<thead><tr style="background-color: #f1f5f9;">';
    for (let j = 0; j < cols; j++) {
      tableHtml += `<th style="padding: 10px; border: 1px solid #cbd5e1; font-weight: 600; text-align: left;">Tiêu đề ${j+1}</th>`;
    }
    tableHtml += '</tr></thead><tbody>';
    for (let i = 0; i < rows; i++) {
      tableHtml += '<tr>';
      for (let j = 0; j < cols; j++) {
        tableHtml += '<td style="padding: 10px; border: 1px solid #cbd5e1;">&nbsp;</td>';
      }
      tableHtml += '</tr>';
    }
    tableHtml += '</table><p>&nbsp;</p>';
    
    runEditorCommand('insertHTML', tableHtml);
  };

  // Summarize post on-demand action with Rate Limiting handling
  const handleSummarizePost = async (postId) => {
    if (!user) {
      showToast('Vui lòng đăng nhập để sử dụng tính năng tóm tắt AI!', 'error');
      return;
    }
    setSummarizingPostId(postId);
    try {
      const response = await fetch(`${API_BASE}/posts/${postId}/summarize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        }
      });

      if (response.ok) {
        const updatedPost = await response.json();
        // Update local posts feed state
        setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
        // Update currently active detail view state
        setActivePostDetail(updatedPost);
        showToast('Tạo bản tóm tắt AI thành công!', 'success');
      } else if (response.status === 429) {
        showToast('Bạn đã gửi quá nhiều yêu cầu tóm tắt AI. Vui lòng đợi 1 phút và thử lại!', 'error');
      } else {
        const errorData = await response.json().catch(() => ({}));
        showToast(errorData.message || 'Không thể tạo bản tóm tắt lúc này. Vui lòng thử lại sau!', 'error');
      }
    } catch (e) {
      showToast('Lỗi kết nối đến máy chủ API.', 'error');
    } finally {
      setSummarizingPostId(null);
    }
  };

  // Insert Image Link Action
  const handleInsertImageLink = () => {
    const url = prompt('Nhập đường dẫn URL hình ảnh:');
    if (url) {
      runEditorCommand('insertImage', url);
    }
  };

  // Insert Local Image File Action
  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Url = event.target.result;
        runEditorCommand('insertImage', base64Url);
      };
      reader.readAsDataURL(file);
      e.target.value = ''; // Clear file input
    }
  };

  // Client-side image compression helper
  const compressImage = (base64Str, maxWidth, maxHeight, quality = 0.7) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedBase64);
      };
      img.onerror = () => {
        resolve(base64Str);
      };
    });
  };

  // Save profile helper to Database
  const saveProfileDataToDb = async (updatedFields) => {
    if (!user) return false;
    
    const payload = {
      fullName: updatedFields.fullName !== undefined ? updatedFields.fullName : profileName,
      bio: updatedFields.bio !== undefined ? updatedFields.bio : profileBio,
      avatar: updatedFields.avatar !== undefined ? updatedFields.avatar : profileAvatar,
      coverPhoto: updatedFields.coverPhoto !== undefined ? updatedFields.coverPhoto : profileCover
    };

    try {
      const response = await fetch(`${API_BASE}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        // Update states
        setProfileName(data.fullName || user.username);
        setProfileBio(data.bio || 'Hãy chia sẻ một chút về lĩnh vực nghiên cứu của bạn...');
        setProfileAvatar(data.avatar || '');
        setProfileCover(data.coverPhoto || '');

        // Update local session
        const updatedUser = { 
          ...user, 
          fullName: data.fullName,
          bio: data.bio,
          avatar: data.avatar,
          coverPhoto: data.coverPhoto
        };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        return true;
      } else {
        showToast('Có lỗi xảy ra khi cập nhật thông tin lên máy chủ.', 'error');
        return false;
      }
    } catch (e) {
      showToast('Không thể kết nối đến máy chủ API.', 'error');
      return false;
    }
  };

  // Avatar Upload Handler
  const handleAvatarFileChange = (e) => {
    const file = e.target.files[0];
    if (file && user) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Url = event.target.result;
        const compressed = await compressImage(base64Url, 300, 300, 0.75);
        const success = await saveProfileDataToDb({ avatar: compressed });
        if (success) {
          showToast('Cập nhật ảnh đại diện thành công!', 'success');
        }
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  // Cover Photo Upload Handler
  const handleCoverFileChange = (e) => {
    const file = e.target.files[0];
    if (file && user) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Url = event.target.result;
        const compressed = await compressImage(base64Url, 1000, 350, 0.75);
        const success = await saveProfileDataToDb({ coverPhoto: compressed });
        if (success) {
          showToast('Cập nhật ảnh bìa thành công!', 'success');
        }
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  // Handle opening text edits for profile
  const handleStartEditProfileText = () => {
    setTempName(profileName);
    setTempBio(profileBio);
    setIsEditingProfileText(true);
  };

  // Save profile text edits
  const handleSaveProfileText = async () => {
    if (!tempName.trim()) {
      showToast('Họ tên không được để trống!', 'error');
      return;
    }
    const success = await saveProfileDataToDb({ fullName: tempName, bio: tempBio });
    if (success) {
      setIsEditingProfileText(false);
      showToast('Cập nhật thông tin cá nhân thành công!', 'success');
    }
  };

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const yyyy = date.getFullYear();
    let mm = date.getMonth() + 1;
    let dd = date.getDate();
    let hh = date.getHours();
    let min = date.getMinutes();

    if (dd < 10) dd = '0' + dd;
    if (mm < 10) mm = '0' + mm;
    if (hh < 10) hh = '0' + hh;
    if (min < 10) min = '0' + min;

    return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
  };

  // Filter posts based on search query
  const filteredPosts = posts.filter(post => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      post.title.toLowerCase().includes(query) ||
      (post.content && post.content.toLowerCase().includes(query)) ||
      post.authorName.toLowerCase().includes(query)
    );
  });

  // Filter only current user's posts
  const userOwnedPosts = filteredPosts.filter(post => {
    if (!user) return false;
    return post.authorUsername && post.authorUsername === user.username;
  });

  // Get user avatar initials
  const getAvatarInitials = (name) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  // Handle clicking on Create Post horizontal bar
  const handleOpenCreatePost = () => {
    if (user) {
      setEditingPost(null); // Not editing
      setActiveModal('createPost');
    } else {
      showToast('Vui lòng đăng nhập để đăng bài viết!', 'error');
      setActiveModal('login');
    }
  };

  // Plaintext extractor helper to display card snippet
  const getPlainTextPreview = (html, maxLength = 240) => {
    if (!html) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    const text = tempDiv.textContent || tempDiv.innerText || '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Helper check if current user is owner of a post
  const isPostOwner = (post) => {
    if (!user) return false;
    return (
      (post.authorUsername && post.authorUsername === user.username) ||
      user.role === 'ROLE_ADMIN'
    );
  };

  return (
    <div className="facebook-theme">
      {/* Brand Header */}
      <header className="app-header">
        <div className="header-container">
          <div className="header-left">
            <div className="brand" onClick={() => setView('feed')} style={{ cursor: 'pointer' }}>
              <BookOpen className="brand-icon" />
              <span className="brand-text">Science<span>Blog</span></span>
            </div>
            
            {/* Facebook style Search Bar */}
            <div className="header-search">
              <Search className="search-icon" />
              <input 
                type="text" 
                placeholder="Tìm kiếm bài viết, tác giả..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="search-clear-btn" onClick={() => setSearchQuery('')}>
                  <X className="clear-icon" />
                </button>
              )}
            </div>
          </div>
          
          <div className="header-right">
            <nav className="auth-nav">
              {user ? (
                <div className="user-profile-menu">
                  {profileAvatar ? (
                    <img 
                      src={profileAvatar} 
                      className="header-avatar-img" 
                      alt="Avatar"
                      onClick={() => setView('profile')}
                      style={{ cursor: 'pointer' }}
                    />
                  ) : (
                    <div 
                      className="header-avatar" 
                      title={profileName || user.username}
                      onClick={() => setView('profile')}
                      style={{ cursor: 'pointer' }}
                    >
                      {getAvatarInitials(profileName || user.username)}
                    </div>
                  )}
                  <div className="user-profile-info" onClick={() => setView('profile')} style={{ cursor: 'pointer' }}>
                    <div className="user-name-title">{profileName || user.username}</div>
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={handleLogout}>Đăng xuất</button>
                </div>
              ) : (
                <>
                  <button className="btn btn-outline" onClick={() => setActiveModal('login')}>Đăng nhập</button>
                  <button className="btn btn-primary" onClick={() => setActiveModal('register')}>Đăng ký</button>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Layout - 2 Columns (1/3 Left, 2/3 Right) */}
      <main className="main-layout">
        
        {/* VIEW 1: MAIN BLOG FEED TIMELINE */}
        {view === 'feed' && (
          <div className="layout-container">
            
            {/* Left Column (1/3 space) */}
            <aside className="sidebar-left">
              {/* User Profile Card */}
              <div className="card profile-widget-card">
                {user ? (
                  <div className="profile-widget-content">
                    {profileAvatar ? (
                      <img src={profileAvatar} className="profile-avatar-img-large" alt="Avatar" />
                    ) : (
                      <div className="profile-avatar-large">
                        {getAvatarInitials(profileName || user.username)}
                      </div>
                    )}
                    <h3 className="profile-name-text">{profileName || user.username}</h3>
                    <p className="profile-username-sub">@{user.username}</p>
                    <span className="user-role-badge">{user.role === 'ROLE_ADMIN' ? 'Admin' : 'Thành viên'}</span>
                    
                    <button 
                      className="btn btn-primary btn-block view-profile-btn" 
                      onClick={() => setView('profile')}
                    >
                      Xem trang cá nhân
                    </button>
                  </div>
                ) : (
                  <div className="profile-widget-content guest-widget">
                    <div className="profile-avatar-large guest-avatar">G</div>
                    <h3 className="profile-name-text">Khách truy cập</h3>
                    <p className="profile-username-sub">Đăng nhập để xem trang cá nhân</p>
                    <button className="btn btn-outline btn-block" onClick={() => setActiveModal('login')}>
                      Đăng nhập tài khoản
                    </button>
                  </div>
                )}
              </div>

              {/* Sidebar Navigation Items */}
              <div className="sidebar-nav-menu">
                <div className="nav-menu-item active">
                  <Home className="nav-menu-icon" />
                  <span>Bản tin bài viết</span>
                </div>
                <div className="nav-menu-item" onClick={() => showToast('Tính năng Bạn bè sẽ được thêm sau!', 'success')}>
                  <Users className="nav-menu-icon" />
                  <span>Bạn bè</span>
                </div>
                <div className="nav-menu-item" onClick={() => showToast('Tính năng Nhóm sẽ được thêm sau!', 'success')}>
                  <Users className="nav-menu-icon" />
                  <span>Nhóm</span>
                </div>
                <div className="nav-menu-item" onClick={() => showToast('Tính năng Đã lưu sẽ được thêm sau!', 'success')}>
                  <Bookmark className="nav-menu-icon" />
                  <span>Đã lưu</span>
                </div>
                <div className="nav-menu-item" onClick={() => showToast('Tính năng Kỷ niệm sẽ được thêm sau!', 'success')}>
                  <History className="nav-menu-icon" />
                  <span>Kỷ niệm</span>
                </div>
                
                <div className="sidebar-separator"></div>
                
                {/* API Reference Link Widget */}
                <div className="card sidebar-card api-reference-card">
                  <h4>OpenAPI Swagger Docs</h4>
                  <p>Khám phá tài liệu đặc tả API chuẩn của dự án.</p>
                  <a href="http://localhost:8080/swagger-ui/index.html" target="_blank" rel="noreferrer" className="api-link-sidebar">
                    <span>Mở Swagger UI</span>
                    <ExternalLink className="api-link-icon" />
                  </a>
                </div>
              </div>
            </aside>

            {/* Right Column (2/3 space) */}
            <section className="feed-right">
              {/* Horizontal Create Post Bar */}
              <div className="card create-post-bar-card">
                <div className="create-post-top-row">
                  {profileAvatar ? (
                    <img src={profileAvatar} className="create-post-avatar-img" alt="Avatar" />
                  ) : (
                    <div className="create-post-avatar">
                      {user ? getAvatarInitials(profileName || user.username) : 'G'}
                    </div>
                  )}
                  <button className="create-post-trigger-input" onClick={handleOpenCreatePost}>
                    {user ? `${profileName || user.username}, hãy chia sẻ bài báo, nghiên cứu hoặc khám phá của bạn...` : 'Hãy chia sẻ bài báo, nghiên cứu hoặc khám phá của bạn...'}
                  </button>
                </div>
                <div className="create-post-divider"></div>
                <div className="create-post-actions-row">
                  <button className="action-item-btn" onClick={handleOpenCreatePost}>
                    <Video className="action-icon red-icon" />
                    <span>Video trực tiếp</span>
                  </button>
                  <button className="action-item-btn" onClick={handleOpenCreatePost}>
                    <ImageIcon className="action-icon green-icon" />
                    <span>Ảnh/video</span>
                  </button>
                  <button className="action-item-btn" onClick={handleOpenCreatePost}>
                    <Smile className="action-icon yellow-icon" />
                    <span>Cảm xúc/hoạt động</span>
                  </button>
                </div>
              </div>

              {/* Post Feed List */}
              <div className="posts-list">
                {postsLoading ? (
                  <div className="loading-spinner-container">
                    <div className="spinner"></div>
                    <p>Đang tải dữ liệu bài viết...</p>
                  </div>
                ) : filteredPosts.length === 0 ? (
                  <div className="card empty-feed-card">
                    {searchQuery ? 'Không tìm thấy bài viết nào phù hợp với từ khóa.' : 'Chưa có bài viết nào được đăng tải. Hãy là người đầu tiên chia sẻ nghiên cứu!'}
                  </div>
                ) : (
                  filteredPosts.map(post => {
                    const hasSummary = post.summary && post.summary.trim() !== '' && !post.summary.includes("Không thể tạo bản tóm tắt tự động");
                    const isOwner = isPostOwner(post);
                    return (
                      <article className="post-card" key={post.id}>
                        <div className="post-header-row">
                          <div className="post-author-avatar">
                            {post.authorAvatar ? (
                              <img src={post.authorAvatar} className="feed-author-avatar-img" alt="Avatar" />
                            ) : (
                              getAvatarInitials(post.authorName)
                            )}
                          </div>
                          <div className="post-author-meta">
                            <h4 className="post-author-name">{post.authorName}</h4>
                            <span className="post-time-meta">{formatDate(post.createdAt)}</span>
                          </div>
                          
                          {/* Top Right Edit & Delete controls */}
                          {isOwner && (
                            <div className="post-controls-buttons">
                              <button 
                                className="control-icon-btn edit-btn" 
                                onClick={(e) => handleStartEditPost(e, post)}
                                title="Chỉnh sửa bài viết"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button 
                                className="control-icon-btn delete-btn" 
                                onClick={(e) => handleDeletePost(e, post.id)}
                                title="Xóa bài viết"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                        
                        <h3 className="post-title post-title-link" onClick={() => setActivePostDetail(post)}>
                          {post.title}
                        </h3>
                        
                        {hasSummary && (
                          <div className="ai-summary-block ai-summary-link" onClick={() => setActivePostDetail(post)}>
                            <Cpu className="ai-icon" />
                            <div className="ai-summary-text">{post.summary}</div>
                          </div>
                        )}
                        
                        <div className="post-content-preview">
                          {getPlainTextPreview(post.content)}
                          <button className="read-more-btn" onClick={() => setActivePostDetail(post)}>
                            Xem chi tiết & đọc toàn văn...
                          </button>
                        </div>

                        <div className="post-feedback-divider"></div>
                        <div className="post-feedback-actions">
                          <button className="feedback-btn" onClick={() => showToast('Cảm ơn bạn đã thích bài viết!', 'success')}>
                            <ThumbsUp className="feedback-icon" />
                            <span>Thích</span>
                          </button>
                          <button className="feedback-btn" onClick={() => setActivePostDetail(post)}>
                            <MessageSquare className="feedback-icon" />
                            <span>Bình luận</span>
                          </button>
                          <button className="feedback-btn" onClick={() => showToast('Đã sao chép liên kết chia sẻ!', 'success')}>
                            <Share2 className="feedback-icon" />
                            <span>Chia sẻ</span>
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>

          </div>
        )}

        {/* VIEW 2: LINKEDIN-STYLE DETAILED PROFILE PAGE */}
        {view === 'profile' && user && (
          <div className="profile-page-container">
            {/* LinkedIn-style profile header card */}
            <div className="card profile-header-card">
              {/* Cover Photo block */}
              <div className="profile-cover-wrapper">
                {profileCover ? (
                  <img src={profileCover} className="profile-cover-img" alt="Cover" />
                ) : (
                  <div className="profile-cover-default"></div>
                )}
                {/* Upload cover camera trigger */}
                <button 
                  type="button"
                  className="cover-camera-trigger" 
                  onClick={() => coverInputRef.current.click()}
                  title="Thay đổi ảnh bìa"
                >
                  <Camera size={18} />
                </button>
                <input 
                  type="file" 
                  ref={coverInputRef} 
                  accept="image/*" 
                  style={{ display: 'none' }} 
                  onChange={handleCoverFileChange} 
                />
              </div>

              {/* Avatar overlapping cover photo */}
              <div className="profile-header-meta-row">
                <div className="profile-avatar-overlapping-wrapper">
                  {profileAvatar ? (
                    <img src={profileAvatar} className="profile-avatar-overlapping-img" alt="Avatar" />
                  ) : (
                    <div className="profile-avatar-overlapping-default">
                      {getAvatarInitials(profileName || user.username)}
                    </div>
                  )}
                  {/* Upload avatar camera trigger */}
                  <button 
                    className="avatar-camera-trigger" 
                    onClick={() => avatarInputRef.current.click()}
                    title="Thay đổi ảnh đại diện"
                  >
                    <Camera size={14} />
                  </button>
                  <input 
                    type="file" 
                    ref={avatarInputRef} 
                    accept="image/*" 
                    style={{ display: 'none' }} 
                    onChange={handleAvatarFileChange} 
                  />
                </div>

                {/* Profile Edit Text values trigger */}
                <div className="profile-action-btn-group">
                  {isEditingProfileText ? (
                    <button className="btn btn-primary" onClick={handleSaveProfileText}>
                      <Save size={15} />
                      <span>Lưu lại</span>
                    </button>
                  ) : (
                    <button className="btn btn-outline" onClick={handleStartEditProfileText}>
                      <Edit3 size={15} />
                      <span>Chỉnh sửa thông tin</span>
                    </button>
                  )}
                  <button className="btn btn-outline" onClick={() => setView('feed')}>
                    Quay lại bản tin
                  </button>
                </div>
              </div>

              {/* Profile Bio Details text */}
              <div className="profile-text-details">
                {isEditingProfileText ? (
                  <div className="profile-text-fields-edit-mode">
                    <div className="form-group">
                      <label>Họ và tên hiển thị</label>
                      <input 
                        type="text" 
                        value={tempName} 
                        onChange={(e) => setTempName(e.target.value)} 
                        placeholder="Nhập họ và tên hiển thị..."
                      />
                    </div>
                    <div className="form-group">
                      <label>Giới thiệu bản thân (Lĩnh vực nghiên cứu, tiểu sử ngắn)</label>
                      <textarea 
                        value={tempBio} 
                        onChange={(e) => setTempBio(e.target.value)} 
                        placeholder="Nhập thông tin nghiên cứu hoặc giới thiệu bản thân..."
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="profile-full-name-title">{profileName}</h2>
                    <p className="profile-bio-text">{profileBio}</p>
                    <div className="profile-badges-row">
                      <span className="profile-badge-item">@{user.username}</span>
                      <span className="profile-badge-item role-badge">{user.role === 'ROLE_ADMIN' ? 'Admin' : 'Thành viên'}</span>
                      <span className="profile-badge-item email-badge">{user.email}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Split layout for Profile page: User posts list */}
            <div className="profile-split-feed-layout">
              <div className="profile-left-column-info">
                <div className="card info-details-card">
                  <h3>Hoạt động khoa học</h3>
                  <div className="info-stat-row">
                    <span className="info-stat-label">Tổng số bài báo đã đăng:</span>
                    <span className="info-stat-number">{userOwnedPosts.length}</span>
                  </div>
                  <div className="info-stat-row">
                    <span className="info-stat-label">Quyền hạn hệ thống:</span>
                    <span className="info-stat-number" style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>
                      {user.role === 'ROLE_ADMIN' ? 'Administrator' : 'Thành viên đóng góp'}
                    </span>
                  </div>
                  <div className="info-stat-row">
                    <span className="info-stat-label">Ngày tham gia:</span>
                    <span className="info-stat-number">Tháng 7, 2026</span>
                  </div>
                </div>
              </div>

              <div className="profile-right-column-feed">
                <div className="section-header" style={{ marginBottom: '16px' }}>
                  <PenTool className="section-icon" />
                  <h2>Các nghiên cứu & Bài viết của bạn ({userOwnedPosts.length})</h2>
                </div>

                <div className="posts-list">
                  {userOwnedPosts.length === 0 ? (
                    <div className="card empty-feed-card" style={{ padding: '32px' }}>
                      Bạn chưa đăng tải bài báo khoa học hay khám phá nào. Hãy quay lại Bản tin để viết bài đầu tiên!
                    </div>
                  ) : (
                    userOwnedPosts.map(post => {
                      const hasSummary = post.summary && post.summary.trim() !== '' && !post.summary.includes("Không thể tạo bản tóm tắt tự động");
                      return (
                        <article className="post-card" key={post.id}>
                          <div className="post-header-row">
                            <div className="post-author-avatar">
                              {post.authorAvatar ? (
                                <img src={post.authorAvatar} className="feed-author-avatar-img" alt="Avatar" />
                              ) : (
                                getAvatarInitials(post.authorName)
                              )}
                            </div>
                            <div className="post-author-meta">
                              <h4 className="post-author-name">{post.authorName}</h4>
                              <span className="post-time-meta">{formatDate(post.createdAt)}</span>
                            </div>
                            
                            {/* Controls buttons in top right corner of card */}
                            <div className="post-controls-buttons">
                              <button 
                                className="control-icon-btn edit-btn" 
                                onClick={(e) => handleStartEditPost(e, post)}
                                title="Chỉnh sửa bài viết"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button 
                                className="control-icon-btn delete-btn" 
                                onClick={(e) => handleDeletePost(e, post.id)}
                                title="Xóa bài viết"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                          
                          <h3 className="post-title post-title-link" onClick={() => setActivePostDetail(post)}>
                            {post.title}
                          </h3>
                          
                          {hasSummary && (
                            <div className="ai-summary-block ai-summary-link" onClick={() => setActivePostDetail(post)}>
                              <Cpu className="ai-icon" />
                              <div className="ai-summary-text">{post.summary}</div>
                            </div>
                          )}
                          
                          <div className="post-content-preview">
                            {getPlainTextPreview(post.content)}
                            <button className="read-more-btn" onClick={() => setActivePostDetail(post)}>
                              Xem chi tiết & đọc toàn văn...
                            </button>
                          </div>

                          <div className="post-feedback-divider"></div>
                          <div className="post-feedback-actions">
                            <button className="feedback-btn" onClick={() => showToast('Cảm ơn bạn đã thích bài viết!', 'success')}>
                              <ThumbsUp className="feedback-icon" />
                              <span>Thích</span>
                            </button>
                            <button className="feedback-btn" onClick={() => setActivePostDetail(post)}>
                              <MessageSquare className="feedback-icon" />
                              <span>Bình luận</span>
                            </button>
                            <button className="feedback-btn" onClick={() => showToast('Đã sao chép liên kết chia sẻ!', 'success')}>
                              <Share2 className="feedback-icon" />
                              <span>Chia sẻ</span>
                            </button>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Login Modal */}
      <div className={`modal-overlay ${activeModal === 'login' ? 'active' : ''}`}>
        <div className="modal-card">
          <button className="modal-close" onClick={() => setActiveModal(null)}>
            <X />
          </button>
          <div className="modal-header">
            <LogIn className="modal-icon" />
            <h2>Chào mừng quay trở lại</h2>
          </div>
          <p className="modal-subheader">Đăng nhập tài khoản của bạn để viết bài và tương tác.</p>
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="loginUsername">Tên đăng nhập hoặc Email</label>
              <input 
                type="text" 
                id="loginUsername" 
                required 
                placeholder="Nhập tên đăng nhập hoặc email..."
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="loginPassword">Mật khẩu</label>
              <input 
                type="password" 
                id="loginPassword" 
                required 
                placeholder="Nhập mật khẩu..."
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
            {loginError && <div className="error-msg">{loginError}</div>}
            <button type="submit" className="btn btn-primary btn-block">Đăng nhập</button>
          </form>
          <div className="modal-footer">
            Chưa có tài khoản? <a href="#" onClick={(e) => { e.preventDefault(); setActiveModal('register'); }}>Đăng ký ngay</a>
          </div>
        </div>
      </div>

      {/* Register Modal */}
      <div className={`modal-overlay ${activeModal === 'register' ? 'active' : ''}`}>
        <div className="modal-card">
          <button className="modal-close" onClick={() => setActiveModal(null)}>
            <X />
          </button>
          <div className="modal-header">
            <UserPlus className="modal-icon" />
            <h2>Tạo tài khoản khoa học</h2>
          </div>
          <p className="modal-subheader">Tham gia cộng đồng nghiên cứu và chia sẻ tri thức.</p>
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label htmlFor="regUsername">Tên đăng nhập <span className="req">*</span></label>
              <input 
                type="text" 
                id="regUsername" 
                required 
                placeholder="Từ 3 đến 50 ký tự..."
                value={regForm.username}
                onChange={(e) => setRegForm(prev => ({ ...prev, username: e.target.value }))}
              />
              {regErrors.username && <div className="field-error">{regErrors.username}</div>}
            </div>
            <div className="form-group">
              <label htmlFor="regFullName">Họ và tên <span className="req">*</span></label>
              <input 
                type="text" 
                id="regFullName" 
                required 
                placeholder="Nhập họ và tên đầy đủ..."
                value={regForm.fullName}
                onChange={(e) => setRegForm(prev => ({ ...prev, fullName: e.target.value }))}
              />
              {regErrors.fullName && <div className="field-error">{regErrors.fullName}</div>}
            </div>
            <div className="form-group">
              <label htmlFor="regEmail">Email <span className="req">*</span></label>
              <input 
                type="email" 
                id="regEmail" 
                required 
                placeholder="Nhập địa chỉ email hợp lệ..."
                value={regForm.email}
                onChange={(e) => setRegForm(prev => ({ ...prev, email: e.target.value }))}
              />
              {regErrors.email && <div className="field-error">{regErrors.email}</div>}
            </div>
            <div className="form-group">
              <label htmlFor="regPassword">Mật khẩu <span className="req">*</span></label>
              <input 
                type="password" 
                id="regPassword" 
                required 
                placeholder="Tối thiểu 6 ký tự..."
                value={regForm.password}
                onChange={(e) => setRegForm(prev => ({ ...prev, password: e.target.value }))}
              />
              {regErrors.password && <div className="field-error">{regErrors.password}</div>}
            </div>
            {regGeneralError && <div className="error-msg">{regGeneralError}</div>}
            <button type="submit" className="btn btn-primary btn-block">Đăng ký thành viên</button>
          </form>
          <div className="modal-footer">
            Đã là thành viên? <a href="#" onClick={(e) => { e.preventDefault(); setActiveModal('login'); }}>Đăng nhập</a>
          </div>
        </div>
      </div>

      {/* Large Create or Edit Post Modal (Facebook Style with Custom WYSIWYG Editor) */}
      <div className={`modal-overlay ${activeModal === 'createPost' ? 'active' : ''}`}>
        <div className="modal-card create-post-large-modal">
          <button className="modal-close" onClick={() => setActiveModal(null)}>
            <X />
          </button>
          <div className="modal-header centered-header">
            <h2>{editingPost ? 'Chỉnh sửa bài viết' : 'Tạo bài viết'}</h2>
          </div>
          <div className="modal-separator"></div>
          
          {user && (
            <div className="create-post-user-info">
              {profileAvatar ? (
                <img src={profileAvatar} className="modal-user-avatar-img" alt="Avatar" />
              ) : (
                <div className="modal-user-avatar">
                  {getAvatarInitials(profileName || user.username)}
                </div>
              )}
              <div className="modal-user-meta">
                <h4 className="modal-user-name">{profileName || user.username}</h4>
                <div className="privacy-select">
                  <Globe className="privacy-icon" />
                  <span>Công khai</span>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleCreateOrEditPost} className="create-post-modal-form">
            <div className="form-group title-input-group">
              <input 
                type="text" 
                required 
                placeholder="Tiêu đề bài viết (Ví dụ: Kỷ nguyên mới của Máy tính lượng tử)..." 
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                className="modal-title-input"
              />
            </div>
            
            {/* Custom WYSIWYG Editor Toolbar */}
            <div className="wysiwyg-toolbar">
              <button type="button" onClick={() => runEditorCommand('bold')} title="In đậm" className="toolbar-btn">
                <Bold size={16} />
              </button>
              <button type="button" onClick={() => runEditorCommand('italic')} title="In nghiêng" className="toolbar-btn">
                <Italic size={16} />
              </button>
              <button type="button" onClick={() => runEditorCommand('underline')} title="Gạch chân" className="toolbar-btn">
                <Underline size={16} />
              </button>
              <span className="toolbar-divider"></span>
              
              <button type="button" onClick={() => runEditorCommand('justifyLeft')} title="Canh lề trái" className="toolbar-btn">
                <AlignLeft size={16} />
              </button>
              <button type="button" onClick={() => runEditorCommand('justifyCenter')} title="Canh giữa" className="toolbar-btn">
                <AlignCenter size={16} />
              </button>
              <button type="button" onClick={() => runEditorCommand('justifyRight')} title="Canh lề phải" className="toolbar-btn">
                <AlignRight size={16} />
              </button>
              <span className="toolbar-divider"></span>
              
              <button type="button" onClick={() => runEditorCommand('insertUnorderedList')} title="Danh sách chấm" className="toolbar-btn">
                <List size={16} />
              </button>
              <button type="button" onClick={() => runEditorCommand('insertOrderedList')} title="Danh sách số" className="toolbar-btn">
                <ListOrdered size={16} />
              </button>
              <span className="toolbar-divider"></span>

              {/* Font Size Selector */}
              <select 
                onChange={(e) => runEditorCommand('fontSize', e.target.value)} 
                title="Cỡ chữ" 
                className="toolbar-select font-size-select"
                defaultValue="3"
              >
                <option value="1">Nhỏ</option>
                <option value="3">Thường</option>
                <option value="5">Lớn</option>
                <option value="7">Rất lớn</option>
              </select>

              {/* Font Family Selector */}
              <select 
                onChange={(e) => runEditorCommand('fontName', e.target.value)} 
                title="Phông chữ" 
                className="toolbar-select font-family-select"
                defaultValue="sans-serif"
              >
                <option value="Arial">Arial</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Courier New">Courier New</option>
                <option value="Georgia">Georgia</option>
                <option value="Trebuchet MS">Trebuchet</option>
                <option value="sans-serif">Mặc định</option>
              </select>
              <span className="toolbar-divider"></span>

              {/* Color Picker */}
              <div className="toolbar-color-picker-wrapper" title="Màu chữ">
                <Palette size={16} className="color-picker-icon" />
                <input 
                  type="color" 
                  onChange={(e) => runEditorCommand('foreColor', e.target.value)} 
                  className="toolbar-color-input"
                />
              </div>
              <span className="toolbar-divider"></span>

              {/* Insert Table Button */}
              <button type="button" onClick={handleInsertTable} title="Kẻ bảng" className="toolbar-btn">
                <TableIcon size={16} />
              </button>

              {/* Insert Image Button */}
              <button type="button" onClick={handleInsertImageLink} title="Chèn ảnh từ URL" className="toolbar-btn">
                <ImageIcon size={16} />
              </button>

              {/* File Image Upload Trigger */}
              <button type="button" onClick={() => fileInputRef.current.click()} title="Tải ảnh lên từ thiết bị" className="toolbar-btn">
                <span style={{ fontSize: '11px', fontWeight: 'bold' }}>UP</span>
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                accept="image/*" 
                style={{ display: 'none' }} 
                onChange={handleImageFileChange} 
              />
            </div>

            {/* Content Editable Area */}
            <div className="form-group editor-container-group">
              <div 
                ref={editorRef}
                contentEditable={true}
                placeholder={user ? `${profileName || user.username}, hãy chia sẻ chi tiết về bài báo, nghiên cứu hoặc khám phá của bạn tại đây...` : 'Hãy chia sẻ bài báo, nghiên cứu hoặc khám phá của bạn...'}
                className="rich-text-editor-area"
              ></div>
            </div>
            
            {/* Decoration Bar */}
            <div className="add-to-post-box">
              <span className="add-to-post-label">Tính năng bổ sung cho bài viết</span>
              <div className="add-to-post-icons">
                <ImageIcon className="add-icon green-icon" onClick={() => fileInputRef.current.click()} title="Tải ảnh từ máy tính" />
                <TableIcon className="add-icon red-icon" onClick={handleInsertTable} title="Kẻ bảng biểu" />
                <Smile className="add-icon yellow-icon" onClick={() => showToast('Nhãn dán đang được phát triển!', 'success')} title="Cảm xúc" />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg submit-post-btn" disabled={postSubmitting}>
              <span>{editingPost ? 'Lưu bài báo & Cập nhật' : 'Đăng bài báo & Nghiên cứu'}</span>
              {postSubmitting && <div className="btn-spinner"></div>}
            </button>
          </form>
        </div>
      </div>

      {/* Post Detailed View Modal */}
      <div className={`modal-overlay ${activePostDetail ? 'active' : ''}`}>
        {activePostDetail && (
          <div className="modal-card post-detail-large-modal">
            <button className="modal-close" onClick={() => setActivePostDetail(null)}>
              <X />
            </button>
            <div className="modal-header centered-header">
              <h2>Chi tiết bài viết</h2>
            </div>
            <div className="modal-separator"></div>
            
            <div className="post-detail-scroll-container">
              {/* Post Author Info Header */}
              <div className="post-detail-author-row">
                <div className="post-detail-avatar">
                  {activePostDetail.authorAvatar ? (
                    <img src={activePostDetail.authorAvatar} className="feed-author-avatar-img" alt="Avatar" />
                  ) : (
                    getAvatarInitials(activePostDetail.authorName)
                  )}
                </div>
                <div className="post-detail-meta">
                  <h4 className="post-detail-author-name">{activePostDetail.authorName}</h4>
                  <span className="post-detail-time">{formatDate(activePostDetail.createdAt)}</span>
                </div>
              </div>

              {/* Title */}
              <h1 className="post-detail-title">{activePostDetail.title}</h1>
              
              {/* AI Summary Section / Trigger Button */}
              {activePostDetail.summary && !activePostDetail.summary.includes("Không thể tạo bản tóm tắt tự động") && activePostDetail.summary.trim() ? (
                <div className="ai-summary-block post-detail-ai-block">
                  <Cpu className="ai-icon" />
                  <div>
                    <strong style={{ display: 'block', fontSize: '13.5px', marginBottom: '4px', color: 'var(--primary-color)' }}>Bản tóm tắt bằng Trí tuệ nhân tạo (Gemini AI):</strong>
                    <div className="ai-summary-text">{activePostDetail.summary}</div>
                  </div>
                </div>
              ) : (
                <div className="post-detail-ai-trigger-container">
                  <button 
                    className="ai-trigger-btn"
                    disabled={summarizingPostId === activePostDetail.id}
                    onClick={() => handleSummarizePost(activePostDetail.id)}
                  >
                    <Cpu className={`ai-trigger-icon ${summarizingPostId === activePostDetail.id ? 'spin-animation' : ''}`} />
                    <span>
                      {summarizingPostId === activePostDetail.id 
                        ? 'Đang phân tích & tóm tắt bằng Gemini AI...' 
                        : 'Tóm tắt bài viết bằng Gemini AI'}
                    </span>
                  </button>
                </div>
              )}

              {/* Styled Rich Text HTML Content */}
              <div 
                className="post-detail-content-html"
                dangerouslySetInnerHTML={{ __html: activePostDetail.content }}
              ></div>
            </div>

            {/* Footer feedback row */}
            <div className="modal-separator"></div>
            <div className="post-detail-footer-actions">
              <button className="feedback-btn" onClick={() => showToast('Cảm ơn bạn đã thích bài viết!', 'success')}>
                <ThumbsUp className="feedback-icon" />
                <span>Thích</span>
              </button>
              <button className="feedback-btn" onClick={() => showToast('Bình luận sẽ được cập nhật ở phiên bản tiếp theo!', 'success')}>
                <MessageSquare className="feedback-icon" />
                <span>Bình luận</span>
              </button>
              <button className="feedback-btn" onClick={() => showToast('Đã sao chép đường dẫn bài viết!', 'success')}>
                <Share2 className="feedback-icon" />
                <span>Chia sẻ</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Global Toasts Container */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div className={`toast toast-${toast.type}`} key={toast.id}>
            {toast.type === 'success' ? (
              <Check className="toast-icon" />
            ) : (
              <AlertCircle className="toast-icon" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
