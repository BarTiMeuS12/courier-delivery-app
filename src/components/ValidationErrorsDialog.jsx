import {
  Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle,
  List, ListItem, ListItemIcon, ListItemText
} from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';

export default function ValidationErrorsDialog({ open, errors, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Проверьте введённые данные</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Некоторые поля заполнены неверно. Они выделены на форме красным.
        </DialogContentText>
        <List dense>
          {errors.map(({ label, message }) => (
            <ListItem key={label}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <ErrorOutlineIcon color="error" fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={label} secondary={message} />
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={onClose} autoFocus>Исправить</Button>
      </DialogActions>
    </Dialog>
  );
}