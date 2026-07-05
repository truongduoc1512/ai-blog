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
  Palette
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
  
  // New State for Detailed Post View Modal
  const [activePostDetail, setActivePostDetail] = useState(null);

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

  // Fetch posts on mount
  useEffect(() => {
    fetchPosts();
  }, []);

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
    showToast('Đăng xuất thành công.', 'success');
  };

  // Create Post handler
  const handleCreatePost = async (e) => {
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
      const response = await fetch(`${API_BASE}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ title: postTitle, content: contentHtml })
      });

      if (response.ok) {
        showToast('Đăng bài viết mới thành công!', 'success');
        setPostTitle('');
        if (editorRef.current) {
          editorRef.current.innerHTML = ''; // Clear editor contents
        }
        setActiveModal(null); // Close creation modal
        fetchPosts();
      } else {
        showToast('Có lỗi xảy ra khi tạo bài viết.', 'error');
      }
    } catch (e) {
      showToast('Không thể kết nối đến máy chủ.', 'error');
    } finally {
      setPostSubmitting(false);
    }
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

  // Get user avatar initials
  const getAvatarInitials = (name) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  // Handle clicking on Create Post horizontal bar
  const handleOpenCreatePost = () => {
    if (user) {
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

  return (
    <div className="facebook-theme">
      {/* Brand Header */}
      <header className="app-header">
        <div className="header-container">
          <div className="header-left">
            <div className="brand">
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
                  <div className="header-avatar" title={user.fullName || user.username}>
                    {getAvatarInitials(user.fullName || user.username)}
                  </div>
                  <div className="user-profile-info">
                    <div className="user-name-title">{user.fullName || user.username}</div>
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
        <div className="layout-container">
          
          {/* Left Column (1/3 space) */}
          <aside className="sidebar-left">
            {/* User Profile Card */}
            <div className="card profile-widget-card">
              {user ? (
                <div className="profile-widget-content">
                  <div className="profile-avatar-large">
                    {getAvatarInitials(user.fullName || user.username)}
                  </div>
                  <h3 className="profile-name-text">{user.fullName || user.username}</h3>
                  <p className="profile-username-sub">@{user.username}</p>
                  <span className="user-role-badge">{user.role === 'ROLE_ADMIN' ? 'Admin' : 'Thành viên'}</span>
                  
                  <button 
                    className="btn btn-primary btn-block view-profile-btn" 
                    onClick={() => showToast('Chức năng trang cá nhân chi tiết đang được phát triển!', 'success')}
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

            {/* Sidebar Navigation Items (Styled like Facebook Left Sidebar) */}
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
            {/* Facebook-style Horizontal Create Post Bar */}
            <div className="card create-post-bar-card">
              <div className="create-post-top-row">
                <div className="create-post-avatar">
                  {user ? getAvatarInitials(user.fullName || user.username) : 'G'}
                </div>
                <button className="create-post-trigger-input" onClick={handleOpenCreatePost}>
                  {user ? `${user.fullName || user.username}, hãy chia sẻ bài báo, nghiên cứu hoặc khám phá của bạn...` : 'Hãy chia sẻ bài báo, nghiên cứu hoặc khám phá của bạn...'}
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

            {/* Post Feed */}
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
                  return (
                    <article className="post-card" key={post.id}>
                      <div className="post-header-row">
                        <div className="post-author-avatar">
                          {getAvatarInitials(post.authorName)}
                        </div>
                        <div className="post-author-meta">
                          <h4 className="post-author-name">{post.authorName}</h4>
                          <span className="post-time-meta">{formatDate(post.createdAt)}</span>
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
                      
                      {/* Only display snippet preview in main page */}
                      <div className="post-content-preview">
                        {getPlainTextPreview(post.content)}
                        <button className="read-more-btn" onClick={() => setActivePostDetail(post)}>
                          Xem chi tiết & đọc toàn văn...
                        </button>
                      </div>

                      {/* Post interactive action bar (Facebook-like) */}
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
              <label htmlFor="loginUsername">Tên đăng nhập</label>
              <input 
                type="text" 
                id="loginUsername" 
                required 
                placeholder="Nhập tên đăng nhập..."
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

      {/* Large Create Post Modal (Facebook Style with Custom WYSIWYG Editor) */}
      <div className={`modal-overlay ${activeModal === 'createPost' ? 'active' : ''}`}>
        <div className="modal-card create-post-large-modal">
          <button className="modal-close" onClick={() => setActiveModal(null)}>
            <X />
          </button>
          <div className="modal-header centered-header">
            <h2>Tạo bài viết</h2>
          </div>
          <div className="modal-separator"></div>
          
          {user && (
            <div className="create-post-user-info">
              <div className="modal-user-avatar">
                {getAvatarInitials(user.fullName || user.username)}
              </div>
              <div className="modal-user-meta">
                <h4 className="modal-user-name">{user.fullName || user.username}</h4>
                <div className="privacy-select">
                  <Globe className="privacy-icon" />
                  <span>Công khai</span>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleCreatePost} className="create-post-modal-form">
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
                placeholder={user ? `${user.fullName || user.username}, hãy chia sẻ chi tiết về bài báo, nghiên cứu hoặc khám phá của bạn tại đây...` : 'Hãy chia sẻ bài báo, nghiên cứu hoặc khám phá của bạn...'}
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
              <span>Đăng bài báo & Nghiên cứu</span>
              {postSubmitting && <div className="btn-spinner"></div>}
            </button>
          </form>
        </div>
      </div>

      {/* Post Detailed View Modal (Facebook style overlay dialog) */}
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
                  {getAvatarInitials(activePostDetail.authorName)}
                </div>
                <div className="post-detail-meta">
                  <h4 className="post-detail-author-name">{activePostDetail.authorName}</h4>
                  <span className="post-detail-time">{formatDate(activePostDetail.createdAt)}</span>
                </div>
              </div>

              {/* Title */}
              <h1 className="post-detail-title">{activePostDetail.title}</h1>
              
              {/* AI Summary Section */}
              {activePostDetail.summary && !activePostDetail.summary.includes("Không thể tạo bản tóm tắt tự động") && (
                <div className="ai-summary-block post-detail-ai-block">
                  <Cpu className="ai-icon" />
                  <div>
                    <strong style={{ display: 'block', fontSize: '13.5px', marginBottom: '4px', color: 'var(--primary-color)' }}>Bản tóm tắt bằng Trí tuệ nhân tạo (Gemini AI):</strong>
                    <div className="ai-summary-text">{activePostDetail.summary}</div>
                  </div>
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
