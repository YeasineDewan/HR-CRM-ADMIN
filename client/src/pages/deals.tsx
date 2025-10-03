import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Button,
  Input,
  Select,
  SelectItem,
  Chip,
  addToast,
  useDisclosure,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { KanbanBoard } from '../components/kanban-board';
import { ModalForm } from '../components/modal-form';
import {
  useGetDealsQuery,
  useCreateDealMutation,
  useUpdateDealMutation,
  useDeleteDealMutation,
  useGetContactsQuery,
} from '../store/api';

const dealSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  contactId: z.string().optional(),
  stage: z.enum(['Prospect', 'Negotiation', 'Won', 'Lost']),
  amount: z.coerce.number().min(0, 'Amount must be a positive number'),
  closeDate: z.string().min(1, 'Close date is required'),
});

type DealFormData = z.infer<typeof dealSchema>;

export const DealsPage: React.FC = () => {
  const [selectedDeal, setSelectedDeal] = React.useState<any>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  
  const { data: dealsData, isLoading, refetch } = useGetDealsQuery({
    limit: 100,
  });
  
  const { data: contactsData } = useGetContactsQuery({
    limit: 100,
  });
  
  const [createDeal, { isLoading: isCreating }] = useCreateDealMutation();
  const [updateDeal, { isLoading: isUpdating }] = useUpdateDealMutation();
  const [deleteDeal, { isLoading: isDeleting }] = useDeleteDealMutation();
  
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DealFormData>({
    resolver: zodResolver(dealSchema),
    defaultValues: {
      title: '',
      contactId: '',
      stage: 'Prospect',
      amount: 0,
      closeDate: new Date().toISOString().split('T')[0],
    },
  });

  const handleAddDeal = (stage: string) => {
    setSelectedDeal(null);
    reset({
      title: '',
      contactId: '',
      stage: stage as any,
      amount: 0,
      closeDate: new Date().toISOString().split('T')[0],
    });
    onOpen();
  };

  const handleEditDeal = (deal: any) => {
    setSelectedDeal(deal);
    reset({
      title: deal.title,
      contactId: deal.contact?.id || '',
      stage: deal.stage,
      amount: deal.amount,
      closeDate: new Date(deal.closeDate).toISOString().split('T')[0],
    });
    onOpen();
  };

  const handleDeleteDeal = async (id: string) => {
    if (confirm('Are you sure you want to delete this deal?')) {
      try {
        await deleteDeal(id).unwrap();
        addToast({
          title: 'Success',
          description: 'Deal deleted successfully',
          severity: 'success',
        });
        refetch();
      } catch (error: any) {
        addToast({
          title: 'Error',
          description: error.data?.message || 'Failed to delete deal',
          severity: 'danger',
        });
      }
    }
  };

  const onSubmit = async (data: DealFormData) => {
    try {
      if (selectedDeal) {
        await updateDeal({
          id: selectedDeal.id,
          ...data,
        }).unwrap();
        addToast({
          title: 'Success',
          description: 'Deal updated successfully',
          severity: 'success',
        });
      } else {
        await createDeal(data).unwrap();
        addToast({
          title: 'Success',
          description: 'Deal created successfully',
          severity: 'success',
        });
      }
      onClose();
      refetch();
    } catch (error: any) {
      addToast({
        title: 'Error',
        description: error.data?.message || 'Failed to save deal',
        severity: 'danger',
      });
    }
  };

  // Organize deals by stage
  const dealsByStage = React.useMemo(() => {
    const deals = dealsData?.data || [];
    return {
      Prospect: deals.filter(deal => deal.stage === 'Prospect'),
      Negotiation: deals.filter(deal => deal.stage === 'Negotiation'),
      Won: deals.filter(deal => deal.stage === 'Won'),
      Lost: deals.filter(deal => deal.stage === 'Lost'),
    };
  }, [dealsData]);

  const kanbanColumns = [
    {
      id: 'Prospect',
      title: 'Prospect',
      items: dealsByStage.Prospect.map(deal => ({
        id: deal.id,
        title: deal.title,
        content: (
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-default-500">{deal.contact?.name || 'No contact'}</span>
              <span className="font-medium">${deal.amount.toLocaleString()}</span>
            </div>
            <div className="text-xs text-default-500">
              Close: {new Date(deal.closeDate).toLocaleDateString()}
            </div>
          </div>
        ),
      })),
      color: 'primary',
    },
    {
      id: 'Negotiation',
      title: 'Negotiation',
      items: dealsByStage.Negotiation.map(deal => ({
        id: deal.id,
        title: deal.title,
        content: (
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-default-500">{deal.contact?.name || 'No contact'}</span>
              <span className="font-medium">${deal.amount.toLocaleString()}</span>
            </div>
            <div className="text-xs text-default-500">
              Close: {new Date(deal.closeDate).toLocaleDateString()}
            </div>
          </div>
        ),
      })),
      color: 'warning',
    },
    {
      id: 'Won',
      title: 'Won',
      items: dealsByStage.Won.map(deal => ({
        id: deal.id,
        title: deal.title,
        content: (
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-default-500">{deal.contact?.name || 'No contact'}</span>
              <span className="font-medium">${deal.amount.toLocaleString()}</span>
            </div>
            <div className="text-xs text-default-500">
              Close: {new Date(deal.closeDate).toLocaleDateString()}
            </div>
          </div>
        ),
      })),
      color: 'success',
    },
    {
      id: 'Lost',
      title: 'Lost',
      items: dealsByStage.Lost.map(deal => ({
        id: deal.id,
        title: deal.title,
        content: (
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-default-500">{deal.contact?.name || 'No contact'}</span>
              <span className="font-medium">${deal.amount.toLocaleString()}</span>
            </div>
            <div className="text-xs text-default-500">
              Close: {new Date(deal.closeDate).toLocaleDateString()}
            </div>
          </div>
        ),
      })),
      color: 'danger',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Deals</h1>
        <Button
          color="primary"
          startContent={<Icon icon="lucide:plus" />}
          onPress={() => handleAddDeal('Prospect')}
        >
          Add Deal
        </Button>
      </div>

      <div className="h-[calc(100vh-180px)]">
        {isLoading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <KanbanBoard
            columns={kanbanColumns}
            onAddItem={handleAddDeal}
            onItemClick={(item, columnId) => {
              const deal = dealsData?.data.find(d => d.id === item.id);
              if (deal) {
                handleEditDeal(deal);
              }
            }}
          />
        )}
      </div>

      <ModalForm
        isOpen={isOpen}
        onClose={onClose}
        title={selectedDeal ? 'Edit Deal' : 'Add Deal'}
        onSubmit={handleSubmit(onSubmit)}
        isSubmitting={isCreating || isUpdating}
      >
        <form className="space-y-4">
          <Controller
            name="title"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label="Deal Title"
                placeholder="New Software License"
                isInvalid={!!errors.title}
                errorMessage={errors.title?.message}
              />
            )}
          />
          
          <Controller
            name="contactId"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Contact"
                placeholder="Select a contact"
                isInvalid={!!errors.contactId}
                errorMessage={errors.contactId?.message}
              >
                {contactsData?.data?.map((contact: any) => (
                  <SelectItem key={contact.id} value={contact.id}>
                    {contact.name} ({contact.company})
                  </SelectItem>
                ))}
              </Select>
            )}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              name="stage"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  label="Stage"
                  isInvalid={!!errors.stage}
                  errorMessage={errors.stage?.message}
                >
                  <SelectItem key="Prospect" value="Prospect">Prospect</SelectItem>
                  <SelectItem key="Negotiation" value="Negotiation">Negotiation</SelectItem>
                  <SelectItem key="Won" value="Won">Won</SelectItem>
                  <SelectItem key="Lost" value="Lost">Lost</SelectItem>
                </Select>
              )}
            />
            
            <Controller
              name="amount"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  type="number"
                  label="Amount"
                  placeholder="10000"
                  startContent={<div className="pointer-events-none">$</div>}
                  isInvalid={!!errors.amount}
                  errorMessage={errors.amount?.message}
                />
              )}
            />
          </div>
          
          <Controller
            name="closeDate"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="date"
                label="Expected Close Date"
                isInvalid={!!errors.closeDate}
                errorMessage={errors.closeDate?.message}
              />
            )}
          />
          
          {selectedDeal && (
            <div className="flex justify-end">
              <Button
                color="danger"
                variant="flat"
                isLoading={isDeleting}
                onPress={() => handleDeleteDeal(selectedDeal.id)}
              >
                Delete Deal
              </Button>
            </div>
          )}
        </form>
      </ModalForm>
    </div>
  );
};
