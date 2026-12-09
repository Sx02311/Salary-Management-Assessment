import React, { useEffect, useMemo, useState } from 'react'
import {
  Alert, AppBar, Avatar, Box, Button, Card, CardContent, Chip, CircularProgress,
  Container, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Drawer,
  FormControl, Grid, IconButton, InputLabel, MenuItem, Paper, Select, Snackbar,
  Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Toolbar, Typography
} from '@mui/material'
import {
  Add, Analytics, ArrowBack, ChevronLeft, ChevronRight, Dashboard, DeleteOutline,
  EditOutlined, Groups, Search, TrendingUp, WorkOutline
} from '@mui/icons-material'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from './api'

const emptyForm = {
  employee_code: '', full_name: '', email: '', job_title: '', department: '',
  country: '', city: '', salary: '', currency: 'USD', employment_status: 'Active', hire_date: ''
}
const money = (value, currency) => {
  const n = Number(value || 0)
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(n) }
  catch { return `${currency} ${n.toLocaleString()}` }
}

function Metric({ title, value, caption, icon, color = '#3157d5' }) {
  return <Card sx={{ height: '100%' }}><CardContent>
    <Stack direction="row" justifyContent="space-between" alignItems="center">
      <Box><Typography color="text.secondary" variant="body2">{title}</Typography>
        <Typography variant="h4" fontWeight={750} sx={{ mt: 1 }}>{value}</Typography>
        <Typography variant="caption" color="text.secondary">{caption}</Typography></Box>
      <Avatar sx={{ bgcolor: `${color}18`, color, width: 48, height: 48 }}>{icon}</Avatar>
    </Stack>
  </CardContent></Card>
}

export default function App() {
  const [section, setSection] = useState('dashboard')
  const [dashboard, setDashboard] = useState(null)
  const [filters, setFilters] = useState({ countries: [], job_titles: [] })
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [countryFilter, setCountryFilter] = useState('')
  const [titleFilter, setTitleFilter] = useState('')
  const [sortBy, setSortBy] = useState('full_name')
  const [sortOrder, setSortOrder] = useState('asc')
  const [insightCountry, setInsightCountry] = useState('')
  const [countryInsight, setCountryInsight] = useState(null)
  const [titleInsight, setTitleInsight] = useState(null)
  const [dialog, setDialog] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' })

  const notify = (message, severity = 'success') => setToast({ open: true, message, severity })
  const loadDashboard = async () => {
    try { const [d, f] = await Promise.all([api.get('/insights/dashboard'), api.get('/meta/filters')]); setDashboard(d.data); setFilters(f.data) }
    catch { notify('Could not load dashboard. Is the API running?', 'error') }
  }
  const loadEmployees = async () => {
    setLoading(true)
    try {
      const response = await api.get('/employees', { params: {
        page, page_size: pageSize, search: search || undefined,
        country: countryFilter || undefined, job_title: titleFilter || undefined,
        sort_by: sortBy, sort_order: sortOrder
      }})
      setRows(response.data.items); setTotal(response.data.total)
    } catch { notify('Unable to load employees', 'error') }
    finally { setLoading(false) }
  }
  useEffect(() => { loadDashboard() }, [])
  useEffect(() => { if (section === 'employees') loadEmployees() }, [section, page, search, countryFilter, titleFilter, sortBy, sortOrder])
  useEffect(() => {
    if (section === 'insights' && insightCountry) {
      Promise.all([
        api.get(`/insights/countries/${encodeURIComponent(insightCountry)}`),
        api.get('/insights/job-titles', { params: { country: insightCountry } })
      ]).then(([c, t]) => { setCountryInsight(c.data); setTitleInsight(t.data) })
        .catch(() => { setCountryInsight(null); setTitleInsight(null) })
    }
  }, [section, insightCountry])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setDialog(true) }
  const openEdit = (employee) => {
    setEditing(employee.id)
    setForm({ ...employee, salary: String(employee.salary), hire_date: employee.hire_date || '' })
    setDialog(true)
  }
  const saveEmployee = async () => {
    const payload = { ...form, salary: Number(form.salary), email: form.email || null,
      department: form.department || null, city: form.city || null, hire_date: form.hire_date || null }
    try {
      if (editing) await api.put(`/employees/${editing}`, payload)
      else await api.post('/employees', payload)
      setDialog(false); notify(editing ? 'Employee updated' : 'Employee added')
      await Promise.all([loadDashboard(), loadEmployees()])
      const f = await api.get('/meta/filters'); setFilters(f.data)
    } catch (error) { notify(error.response?.data?.detail || 'Unable to save employee', 'error') }
  }
  const removeEmployee = async (employee) => {
    if (!window.confirm(`Delete ${employee.full_name}? This cannot be undone.`)) return
    try { await api.delete(`/employees/${employee.id}`); notify('Employee deleted'); await loadEmployees(); await loadDashboard() }
    catch { notify('Unable to delete employee', 'error') }
  }

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: <Dashboard/> },
    { id: 'employees', label: 'Employees', icon: <Groups/> },
    { id: 'insights', label: 'Salary insights', icon: <Analytics/> }
  ]

  return <Box sx={{ minHeight: '100vh', display: 'flex' }}>
    <Drawer variant="permanent" sx={{ width: 248, flexShrink: 0, '& .MuiDrawer-paper': { width: 248, boxSizing: 'border-box', border: 0, bgcolor: '#111a32', color: 'white', p: 2 } }}>
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 1, py: 2, mb: 3 }}>
        <Avatar sx={{ bgcolor: '#5978ef', fontWeight: 800 }}>P</Avatar>
        <Box><Typography fontWeight={800}>People & Pay</Typography><Typography variant="caption" sx={{ color: '#aab5d0' }}>HR MANAGEMENT</Typography></Box>
      </Stack>
      <Typography variant="overline" sx={{ color: '#8793b2', px: 1 }}>WORKSPACE</Typography>
      <Stack spacing={0.7} sx={{ mt: 1 }}>
        {navItems.map(item => <Button key={item.id} onClick={() => setSection(item.id)} startIcon={item.icon}
          sx={{ justifyContent: 'flex-start', color: section === item.id ? 'white' : '#b9c3dc',
            bgcolor: section === item.id ? '#2e416d' : 'transparent', py: 1.3, px: 1.5,
            '&:hover': { bgcolor: '#26385f' } }}>{item.label}</Button>)}
      </Stack>
      <Box sx={{ flex: 1 }}/>
      <Box sx={{ p: 1.5, bgcolor: '#1b2949', borderRadius: 3 }}>
        <Typography variant="caption" sx={{ color: '#aab5d0' }}>HR ADMIN WORKSPACE</Typography>
        <Typography variant="body2" fontWeight={700} sx={{ mt: .5 }}>People Operations</Typography>
      </Box>
    </Drawer>

    <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
      <AppBar position="static" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #e8ebf2' }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box><Typography variant="body2" color="text.secondary">Human Resources / {navItems.find(x => x.id === section)?.label}</Typography>
            <Typography variant="h6" fontWeight={750}>{navItems.find(x => x.id === section)?.label}</Typography></Box>
          <Stack direction="row" alignItems="center" spacing={1}><Avatar sx={{ width: 34, height: 34, bgcolor: '#e9edff', color: '#3157d5' }}>HR</Avatar><Typography variant="body2" fontWeight={600}>HR Manager</Typography></Stack>
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {section === 'dashboard' && <Stack spacing={3}>
          <Box><Typography variant="h4" fontWeight={800}>Good morning 👋</Typography><Typography color="text.secondary">Here is your workforce and compensation overview.</Typography></Box>
          <Grid container spacing={2.2}>
            <Grid item xs={12} sm={6} lg={3}><Metric title="Total employees" value={dashboard?.total_employees?.toLocaleString() ?? '—'} caption="Across all locations" icon={<Groups/>}/></Grid>
            <Grid item xs={12} sm={6} lg={3}><Metric title="Active employees" value={dashboard?.active_employees?.toLocaleString() ?? '—'} caption="Currently active" icon={<TrendingUp/>} color="#15966b"/></Grid>
            <Grid item xs={12} sm={6} lg={3}><Metric title="Countries" value={dashboard?.countries ?? '—'} caption="Workforce locations" icon={<Analytics/>} color="#a16bd7"/></Grid>
            <Grid item xs={12} sm={6} lg={3}><Metric title="Job titles" value={dashboard?.job_titles ?? '—'} caption="Distinct roles" icon={<WorkOutline/>} color="#d68b32"/></Grid>
          </Grid>
          <Grid container spacing={2.2}>
            <Grid item xs={12} md={7}><Card><CardContent>
              <Typography variant="h6" fontWeight={750}>Average salary by currency</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Averages are separated by currency; unlike currencies are not combined.</Typography>
              {(dashboard?.average_salary_by_currency || []).length ? <Stack spacing={2}>
                {dashboard.average_salary_by_currency.map(item => <Box key={item.currency}>
                  <Stack direction="row" justifyContent="space-between"><Typography fontWeight={600}>{item.currency}</Typography><Typography fontWeight={700}>{money(item.average_salary, item.currency)}</Typography></Stack>
                  <Typography variant="caption" color="text.secondary">{item.employees.toLocaleString()} employees</Typography>
                </Box>)}
              </Stack> : <Typography color="text.secondary">No employee data yet. Add an employee or run the seed script.</Typography>}
            </CardContent></Card></Grid>
            <Grid item xs={12} md={5}><Card sx={{ height: '100%' }}><CardContent>
              <Typography variant="h6" fontWeight={750}>Quick actions</Typography><Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>Manage your workforce data.</Typography>
              <Stack spacing={1.5}><Button variant="contained" startIcon={<Add/>} onClick={openCreate}>Add employee</Button><Button variant="outlined" startIcon={<Groups/>} onClick={() => setSection('employees')}>Browse employees</Button><Button variant="outlined" startIcon={<Analytics/>} onClick={() => { setInsightCountry(filters.countries[0] || ''); setSection('insights') }}>View salary insights</Button></Stack>
            </CardContent></Card></Grid>
          </Grid>
        </Stack>}

        {section === 'employees' && <Stack spacing={2.5}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2}>
            <Box><Typography variant="h4" fontWeight={800}>Employee directory</Typography><Typography color="text.secondary">Search and manage employee records.</Typography></Box>
            <Button variant="contained" startIcon={<Add/>} onClick={openCreate}>Add employee</Button>
          </Stack>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Grid container spacing={1.5} alignItems="center">
              <Grid item xs={12} md={4}><TextField fullWidth size="small" placeholder="Search name, code or job title" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} InputProps={{ startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }}/> }}/></Grid>
              <Grid item xs={12} sm={6} md={3}><FormControl fullWidth size="small"><InputLabel>Country</InputLabel><Select label="Country" value={countryFilter} onChange={e => { setCountryFilter(e.target.value); setPage(1) }}><MenuItem value="">All countries</MenuItem>{filters.countries.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}</Select></FormControl></Grid>
              <Grid item xs={12} sm={6} md={3}><FormControl fullWidth size="small"><InputLabel>Job title</InputLabel><Select label="Job title" value={titleFilter} onChange={e => { setTitleFilter(e.target.value); setPage(1) }}><MenuItem value="">All job titles</MenuItem>{filters.job_titles.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}</Select></FormControl></Grid>
              <Grid item xs={6} md={1.2}><FormControl fullWidth size="small"><InputLabel>Sort</InputLabel><Select label="Sort" value={sortBy} onChange={e => setSortBy(e.target.value)}><MenuItem value="full_name">Name</MenuItem><MenuItem value="salary">Salary</MenuItem><MenuItem value="country">Country</MenuItem><MenuItem value="job_title">Title</MenuItem></Select></FormControl></Grid>
              <Grid item xs={6} md={.8}><FormControl fullWidth size="small"><InputLabel>Order</InputLabel><Select label="Order" value={sortOrder} onChange={e => setSortOrder(e.target.value)}><MenuItem value="asc">A–Z</MenuItem><MenuItem value="desc">Z–A</MenuItem></Select></FormControl></Grid>
            </Grid>
          </Paper>
          <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <Box sx={{ px: 2.5, py: 2, display: 'flex', justifyContent: 'space-between' }}><Typography fontWeight={750}>Employees</Typography><Typography variant="body2" color="text.secondary">{total.toLocaleString()} records</Typography></Box>
            <Divider/>
            {loading ? <Box sx={{ display: 'grid', placeItems: 'center', p: 6 }}><CircularProgress/></Box> :
            <TableContainer><Table size="medium">
              <TableHead><TableRow sx={{ bgcolor: '#f8f9fc' }}>{['Employee','Job title','Location','Salary','Status','Actions'].map(h => <TableCell key={h} sx={{ fontWeight: 750 }}>{h}</TableCell>)}</TableRow></TableHead>
              <TableBody>{rows.map(employee => <TableRow hover key={employee.id}>
                <TableCell><Typography fontWeight={650}>{employee.full_name}</Typography><Typography variant="caption" color="text.secondary">{employee.employee_code} · {employee.email || 'No email'}</Typography></TableCell>
                <TableCell>{employee.job_title}<Typography variant="caption" display="block" color="text.secondary">{employee.department || '—'}</Typography></TableCell>
                <TableCell>{employee.city ? `${employee.city}, ` : ''}{employee.country}</TableCell>
                <TableCell><Typography fontWeight={650}>{money(employee.salary, employee.currency)}</Typography></TableCell>
                <TableCell><Chip size="small" label={employee.employment_status} color={employee.employment_status === 'Active' ? 'success' : employee.employment_status === 'On Leave' ? 'warning' : 'default'}/></TableCell>
                <TableCell><IconButton size="small" onClick={() => openEdit(employee)} aria-label="Edit employee"><EditOutlined fontSize="small"/></IconButton><IconButton size="small" color="error" onClick={() => removeEmployee(employee)} aria-label="Delete employee"><DeleteOutline fontSize="small"/></IconButton></TableCell>
              </TableRow>)}
              {!rows.length && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>No employees found. Adjust filters or add an employee.</TableCell></TableRow>}
              </TableBody></Table></TableContainer>}
            <Divider/>
            <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={2} sx={{ p: 1.5 }}>
              <Typography variant="body2" color="text.secondary">Page {page} of {Math.max(1, Math.ceil(total / pageSize))}</Typography>
              <IconButton disabled={page <= 1} onClick={() => setPage(p => p - 1)}><ChevronLeft/></IconButton>
              <IconButton disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(p => p + 1)}><ChevronRight/></IconButton>
            </Stack>
          </Paper>
        </Stack>}

        {section === 'insights' && <Stack spacing={3}>
          <Box><Typography variant="h4" fontWeight={800}>Salary insights</Typography><Typography color="text.secondary">Understand compensation by geography and role.</Typography></Box>
          <Paper sx={{ p: 2.5 }}><FormControl sx={{ minWidth: 280 }}><InputLabel>Choose country</InputLabel><Select label="Choose country" value={insightCountry} onChange={e => setInsightCountry(e.target.value)}><MenuItem value="">Select a country</MenuItem>{filters.countries.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}</Select></FormControl></Paper>
          {countryInsight && <><Grid container spacing={2}>
            {countryInsight.salary_by_currency.map(m => <React.Fragment key={m.currency}>
              <Grid item xs={12} sm={6} lg={3}><Metric title={`Minimum (${m.currency})`} value={money(m.minimum_salary, m.currency)} caption={`${m.employee_count} employees`} icon={<TrendingUp/>}/></Grid>
              <Grid item xs={12} sm={6} lg={3}><Metric title={`Maximum (${m.currency})`} value={money(m.maximum_salary, m.currency)} caption="Highest recorded salary" icon={<TrendingUp/>} color="#15966b"/></Grid>
              <Grid item xs={12} sm={6} lg={3}><Metric title={`Average (${m.currency})`} value={money(m.average_salary, m.currency)} caption="Average salary" icon={<Analytics/>} color="#a16bd7"/></Grid>
              <Grid item xs={12} sm={6} lg={3}><Metric title="Employees" value={m.employee_count.toLocaleString()} caption={insightCountry} icon={<Groups/>} color="#d68b32"/></Grid>
            </React.Fragment>)}
          </Grid>
          <Card><CardContent><Typography variant="h6" fontWeight={750}>Average salary by job title</Typography><Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Grouped by currency to keep comparisons meaningful.</Typography>
            {titleInsight?.items?.length ? <Box sx={{ width: '100%', height: Math.max(300, titleInsight.items.length * 48) }}>
              <ResponsiveContainer><BarChart data={titleInsight.items} layout="vertical" margin={{ left: 24, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number"/><YAxis type="category" dataKey="job_title" width={170} tick={{ fontSize: 12 }}/><Tooltip formatter={(v, n, p) => [money(v, p.payload.currency), 'Average salary']}/><Bar dataKey="average_salary" fill="#3157d5" radius={[0, 6, 6, 0]}/>
              </BarChart></ResponsiveContainer></Box> : <Typography color="text.secondary">No job-title salary data for this country.</Typography>}
            {titleInsight?.items?.length > 0 && <TableContainer sx={{ mt: 2 }}><Table size="small"><TableHead><TableRow><TableCell>Job title</TableCell><TableCell>Currency</TableCell><TableCell>Employees</TableCell><TableCell>Average salary</TableCell></TableRow></TableHead><TableBody>{titleInsight.items.map(item => <TableRow key={`${item.job_title}-${item.currency}`}><TableCell>{item.job_title}</TableCell><TableCell>{item.currency}</TableCell><TableCell>{item.employee_count}</TableCell><TableCell>{money(item.average_salary, item.currency)}</TableCell></TableRow>)}</TableBody></Table></TableContainer>}
          </CardContent></Card></>}
          {!insightCountry && <Alert severity="info">Select a country to view salary metrics.</Alert>}
        </Stack>}
      </Container>
    </Box>

    <Dialog open={dialog} onClose={() => setDialog(false)} fullWidth maxWidth="md">
      <DialogTitle>{editing ? 'Edit employee' : 'Add employee'}</DialogTitle>
      <DialogContent><Grid container spacing={2} sx={{ pt: 1 }}>
        {[
          ['employee_code','Employee code'],['full_name','Full name'],['email','Email'],['job_title','Job title'],
          ['department','Department'],['country','Country'],['city','City'],['salary','Salary'],
          ['currency','Currency'],['hire_date','Hire date']
        ].map(([key,label]) => <Grid item xs={12} sm={6} key={key}><TextField fullWidth label={label} type={key === 'salary' ? 'number' : key === 'hire_date' ? 'date' : 'text'}
          InputLabelProps={key === 'hire_date' ? { shrink: true } : undefined}
          inputProps={key === 'salary' ? { min: 0, step: '0.01' } : undefined}
          value={form[key] ?? ''} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}/></Grid>)}
        <Grid item xs={12} sm={6}><FormControl fullWidth><InputLabel>Status</InputLabel><Select label="Status" value={form.employment_status} onChange={e => setForm(f => ({ ...f, employment_status: e.target.value }))}><MenuItem value="Active">Active</MenuItem><MenuItem value="On Leave">On Leave</MenuItem><MenuItem value="Inactive">Inactive</MenuItem></Select></FormControl></Grid>
      </Grid></DialogContent>
      <DialogActions sx={{ p: 2 }}><Button onClick={() => setDialog(false)}>Cancel</Button><Button variant="contained" onClick={saveEmployee} disabled={!form.employee_code || !form.full_name || !form.job_title || !form.country || form.salary === ''}>Save employee</Button></DialogActions>
    </Dialog>
    <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast(t => ({ ...t, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
      <Alert severity={toast.severity} onClose={() => setToast(t => ({ ...t, open: false }))}>{toast.message}</Alert>
    </Snackbar>
  </Box>
}
