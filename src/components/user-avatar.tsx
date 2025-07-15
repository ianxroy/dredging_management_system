
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@/lib/types";

interface UserAvatarProps {
    user: User;
}

export function UserAvatar({ user }: UserAvatarProps) {
    const fullName = `${user.firstName} ${user.lastName}`;
    const fallback = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`;
    const avatarUrl = user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=3399CC&color=fff`;

    return (
        <div className="flex items-center gap-3">
            <Avatar>
                <AvatarImage src={avatarUrl} alt={fullName} />
                <AvatarFallback>{fallback}</AvatarFallback>
            </Avatar>
            <div>
                <p className="font-semibold">{fullName}</p>
                <p className="text-xs text-muted-foreground">{user.role}</p>
            </div>
        </div>
    )
}
