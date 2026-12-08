interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <p>
            {error.status} {error.message}
        </p>
    );
}
