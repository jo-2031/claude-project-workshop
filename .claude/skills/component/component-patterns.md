# Component Patterns

## Query hook pattern
```typescript
export function useTasks(projectId: string) {
  return useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => api.get<Task[]>(`/projects/${projectId}/tasks`)
  })
}
```

## Mutation hook pattern
```typescript
export function useCreateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateTaskInput) => api.post<Task>('/tasks', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] })
  })
}
```

## Component with loading/error states
```tsx
if (isLoading) return <Spinner />
if (isError) return <ErrorMessage message="Failed to load tasks" />
if (!data?.length) return <EmptyState message="No tasks yet" />
```

## Form with Zod resolver
```tsx
const form = useForm<CreateTaskInput>({
  resolver: zodResolver(CreateTaskSchema)
})
```
