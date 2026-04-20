# Route Patterns

## Standard route file
```typescript
router.post(
  '/',
  authenticate,
  requireRole('MEMBER'),
  validateBody(CreateTaskSchema),
  taskController.create
)
```

## Controller pattern
```typescript
export const create = async (req: Request, res: Response) => {
  const task = await taskService.create(req.user!.id, req.body)
  res.status(201).json({ data: task })
}
```

## Service error pattern
```typescript
if (!project) throw new NotFoundError('Project not found')
if (!isMember) throw new ForbiddenError('Not a workspace member')
```

## Response envelope
```typescript
// Success
{ data: T }

// Error
{ error: { message: string, code: string } }
```
