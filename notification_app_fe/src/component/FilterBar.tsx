import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButtonGroup,
  ToggleButton,
  Typography,
  type SelectChangeEvent,
} from "@mui/material";
import AllInboxIcon from "@mui/icons-material/AllInbox";
import FiberNewIcon from "@mui/icons-material/FiberNew";
import DoneAllIcon from "@mui/icons-material/DoneAll";

export type ReadFilter = "all" | "new" | "read";

interface Props {
  typeFilter: string;
  readFilter: ReadFilter;
  onTypeChange: (value: string) => void;
  onReadChange: (value: ReadFilter) => void;
}

const TYPES = ["All", "Event", "Result", "Placement", "Farewell"];

export default function FilterBar({ typeFilter, readFilter, onTypeChange, onReadChange }: Props) {
  function handleTypeChange(e: SelectChangeEvent) {
    onTypeChange(e.target.value);
  }

  function handleReadChange(_: React.MouseEvent, value: ReadFilter | null) {
    if (value) onReadChange(value);
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 2,
        alignItems: "center",
        mb: 2,
        px: 1,
        py: 1.5,
        bgcolor: "background.paper",
        borderRadius: 1,
        boxShadow: 1,
      }}
    >
      <Typography variant="subtitle2" color="text.secondary" sx={{ mr: 1 }}>
        Filters:
      </Typography>

      <FormControl size="small" sx={{ minWidth: 160 }}>
        <InputLabel>Notification Type</InputLabel>
        <Select value={typeFilter} label="Notification Type" onChange={handleTypeChange}>
          {TYPES.map((t) => (
            <MenuItem key={t} value={t === "All" ? "" : t}>
              {t}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <ToggleButtonGroup
        value={readFilter}
        exclusive
        onChange={handleReadChange}
        size="small"
        aria-label="read status filter"
      >
        <ToggleButton value="all">
          <AllInboxIcon fontSize="small" sx={{ mr: 0.5 }} /> All
        </ToggleButton>
        <ToggleButton value="new">
          <FiberNewIcon fontSize="small" sx={{ mr: 0.5 }} /> New
        </ToggleButton>
        <ToggleButton value="read">
          <DoneAllIcon fontSize="small" sx={{ mr: 0.5 }} /> Read
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
}
