import { useState, useMemo } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Divider,
  Pagination,
  Tabs,
  Tab,
  Badge,
  IconButton,
  Tooltip,
  Container,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import StarIcon from "@mui/icons-material/Star";
import NotificationsIcon from "@mui/icons-material/Notifications";
import NotificationCard from "../component/NotificationCard";
import FilterBar, { type ReadFilter } from "../component/FilterBar";
import { useNotifications } from "../hook/useNotifications";

const PAGE_SIZE = 10;

export default function NotificationsPage() {
  const [typeFilter, setTypeFilter] = useState("");
  const [readFilter, setReadFilter] = useState<ReadFilter>("all");
  const [tab, setTab] = useState(0);

  const { notifications, priorityNotifications, loading, error, page, setPage, refresh, markAsRead } =
    useNotifications({ limit: 100, notification_type: typeFilter || undefined });

  const filtered = useMemo(() => {
    let list = tab === 0 ? notifications : priorityNotifications;
    if (readFilter === "new") list = list.filter((n) => !n.isRead);
    if (readFilter === "read") list = list.filter((n) => n.isRead);
    return list;
  }, [notifications, priorityNotifications, readFilter, tab]);

  const pageSlice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <Container maxWidth="md" sx={{ py: { xs: 2, md: 4 } }}>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Badge badgeContent={unreadCount} color="primary">
            <NotificationsIcon color="action" />
          </Badge>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Notifications
          </Typography>
        </Box>
        <Tooltip title="Refresh">
          <IconButton onClick={refresh} disabled={loading}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Tabs */}
      <Tabs
        value={tab}
        onChange={(_, v) => { setTab(v); setPage(1); }}
        sx={{ mb: 2 }}
        indicatorColor="primary"
        textColor="primary"
      >
        <Tab label="All Notifications" icon={<NotificationsIcon />} iconPosition="start" />
        <Tab label="Priority Inbox" icon={<StarIcon />} iconPosition="start" />
      </Tabs>

      <FilterBar
        typeFilter={typeFilter}
        readFilter={readFilter}
        onTypeChange={(v) => { setTypeFilter(v); setPage(1); }}
        onReadChange={(v) => { setReadFilter(v); setPage(1); }}
      />

      <Divider sx={{ mb: 2 }} />

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!loading && !error && pageSlice.length === 0 && (
        <Box sx={{ textAlign: "center", py: 6 }}>
          <Typography color="text.secondary">No notifications found.</Typography>
        </Box>
      )}

      {!loading && pageSlice.map((n) => (
        <NotificationCard
          key={n.ID}
          notification={n}
          onMarkRead={markAsRead}
          showPriorityBadge={tab === 1}
        />
      ))}

      {totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, v) => setPage(v)}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}
    </Container>
  );
}
