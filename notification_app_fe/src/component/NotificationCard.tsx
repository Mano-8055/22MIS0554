import {
  Card,
  CardContent,
  Chip,
  Typography,
  Box,
  IconButton,
  Tooltip,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import { type Notification, PRIORITY_WEIGHT } from "../service/notificationService";

const TYPE_COLOR: Record<string, "success" | "warning" | "error" | "info"> = {
  Placement: "success",
  Result: "warning",
  Event: "info",
  Farewell: "error",
};

interface Props {
  notification: Notification;
  onMarkRead: (id: string) => void;
  showPriorityBadge?: boolean;
}

export default function NotificationCard({ notification, onMarkRead, showPriorityBadge }: Props) {
  const { ID, Type, Message, Timestamp, isRead } = notification;
  const priority = PRIORITY_WEIGHT[Type] ?? 0;

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 1.5,
        opacity: isRead ? 0.6 : 1,
        borderLeft: "4px solid",
        borderLeftColor: isRead ? "grey.400" : `${TYPE_COLOR[Type] ?? "primary"}.main`,
        transition: "opacity 0.3s",
      }}
    >
      <CardContent sx={{ pb: "12px !important" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
            <Chip label={Type} color={TYPE_COLOR[Type] ?? "default"} size="small" />
            {showPriorityBadge && priority > 0 && (
              <Chip label={`P${4 - priority}`} size="small" variant="outlined" color="secondary" />
            )}
            {!isRead && <Chip label="New" size="small" color="primary" variant="filled" />}
          </Box>
          <Tooltip title={isRead ? "Already read" : "Mark as read"}>
            <span>
              <IconButton
                size="small"
                onClick={() => onMarkRead(ID)}
                disabled={isRead}
                color={isRead ? "default" : "primary"}
              >
                {isRead
                  ? <CheckCircleIcon fontSize="small" />
                  : <CheckCircleOutlinedIcon fontSize="small" />}
              </IconButton>
            </span>
          </Tooltip>
        </Box>

        <Typography variant="body2" sx={{ mt: 1, wordBreak: "break-word" }}>
          {Message}
        </Typography>

        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
          {new Date(Timestamp).toLocaleString()}
        </Typography>
      </CardContent>
    </Card>
  );
}
