function BellSvg({ count }) {
  return (
    <svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" width="38" height="38">
      <path
        d="M20 6C13.5 6 10 12 10 18L10 26L6 30L34 30L30 26L30 18C30 12 26.5 6 20 6Z"
        fill="#a78bfa"
        stroke="#7c3aed"
        strokeWidth="1"
      />
      <ellipse cx="20" cy="32" rx="3.5" ry="2.2" fill="#a78bfa" />
      <circle cx="29" cy="10" r="5" fill="#ef4444" />
      <text
        x="29"
        y="13.5"
        textAnchor="middle"
        fill="#fff"
        fontSize="6"
        fontWeight="bold"
        fontFamily="Poppins,sans-serif"
      >
        {count > 9 ? "9+" : count}
      </text>
    </svg>
  );
}

function NotificationCenter({
  unreadCount,
  notifLoaded,
  isNotifOpen,
  notifView,
  visibleNotifications,
  broadcasts,
  normalizedRole,
  broadcastForm,
  isSubmittingBroadcast,
  onToggleNotifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onChangeNotifView,
  onBroadcastFormChange,
  onSubmitBroadcast,
  formatDateTime,
}) {
  return (
    <div className="notif-shell">
      <button type="button" className="bell-wrap" onClick={onToggleNotifications} title="Notifications">
        <BellSvg count={unreadCount} />
      </button>

      {isNotifOpen ? (
        <div className="np-panel">
          {notifView === "inbox" ? (
            <div>
              <div className="np-head">
                <span className="np-title">Notifications</span>
                <span className="np-badge">{unreadCount} new</span>
              </div>

              <div className="np-msg-list">
                {visibleNotifications.length ? (
                  visibleNotifications.map((item) => (
                    <button
                      key={item.notificationId}
                      type="button"
                      className={`np-msg ${item.read ? "" : "np-unread"}`}
                      onClick={() => onMarkAsRead(item.notificationId)}
                    >
                      <div className="np-msg-av">{item.title?.slice(0, 2).toUpperCase() || "NT"}</div>
                      <div className="np-msg-body">
                        <div className="np-msg-r1">
                          <span className="np-msg-name">{item.title || "Notification"}</span>
                        </div>
                        <div className="np-msg-preview">{item.message || "No message available."}</div>
                        <div className="np-msg-time">
                          {formatDateTime(item.createdAt)} | {item.read ? "Read" : "Unread"}
                        </div>
                      </div>
                      {!item.read ? <div className="np-msg-dot" /> : null}
                    </button>
                  ))
                ) : (
                  <div className="np-empty">
                    {notifLoaded ? "No notifications available." : "Loading notifications..."}
                  </div>
                )}
              </div>

              <div className="np-mark-row">
                <button className="np-link-btn" type="button" onClick={onMarkAllAsRead}>
                  Mark all as read
                </button>
              </div>

              {(normalizedRole === "ADMIN" || normalizedRole === "MANAGER") && (
                <div className="np-announce">
                  <div className="np-announce-title">Send Announcement</div>
                  <div className="np-announce-btns">
                    <button
                      className="np-ann-btn np-ann-dark"
                      type="button"
                      onClick={() => onChangeNotifView("broadcast")}
                    >
                      <span className="np-ann-icon">Broadcasts</span>
                      <span className="np-ann-label">Broadcasts</span>
                      <span className="np-ann-sub">View active notices</span>
                    </button>
                    <button
                      className="np-ann-btn np-ann-purple"
                      type="button"
                      onClick={() => onChangeNotifView("compose")}
                    >
                      <span className="np-ann-icon">Create</span>
                      <span className="np-ann-label">Add Broadcast</span>
                      <span className="np-ann-sub">Create a new notice</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {notifView === "broadcast" ? (
            <div>
              <div className="np-head">
                <button className="np-back" type="button" onClick={() => onChangeNotifView("inbox")}>
                  {"<"}
                </button>
                <span className="np-title">Broadcasts</span>
              </div>

              <div className="np-bc-section-title">Active Broadcasts</div>
              <div id="npBcList">
                {broadcasts.length ? (
                  broadcasts.map((item) => (
                    <div key={item.broadcastId} className="np-bc-item">
                      <div className="np-bc-top">
                        <span className="np-bc-ttl">{item.title}</span>
                      </div>
                      <div className="np-bc-msg">{item.message}</div>
                      <div className="np-bc-meta">
                        {item.createdByName || "System"} | {formatDateTime(item.createdAt)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="np-empty">No active broadcasts found.</div>
                )}
              </div>
            </div>
          ) : null}

          {notifView === "compose" ? (
            <div>
              <div className="np-head">
                <button className="np-back" type="button" onClick={() => onChangeNotifView("inbox")}>
                  {"<"}
                </button>
                <span className="np-title">Add Broadcast</span>
              </div>

              <form className="np-compose-body" onSubmit={onSubmitBroadcast}>
                <div className="np-field">
                  <label className="np-label" htmlFor="broadcastTitle">
                    Broadcast Title
                  </label>
                  <input
                    id="broadcastTitle"
                    className="np-input"
                    value={broadcastForm.title}
                    onChange={(event) => onBroadcastFormChange("title", event.target.value)}
                  />
                </div>

                <div className="np-field">
                  <label className="np-label" htmlFor="broadcastMessage">
                    Broadcast Message
                  </label>
                  <textarea
                    id="broadcastMessage"
                    className="np-textarea"
                    value={broadcastForm.message}
                    onChange={(event) => onBroadcastFormChange("message", event.target.value)}
                  />
                </div>

                <div className="np-compose-acts">
                  <button className="np-btn-cancel" type="button" onClick={() => onChangeNotifView("inbox")}>
                    Cancel
                  </button>
                  <button className="np-btn-submit" type="submit" disabled={isSubmittingBroadcast}>
                    {isSubmittingBroadcast ? "Sending..." : "Submit"}
                  </button>
                </div>
              </form>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export default NotificationCenter;
