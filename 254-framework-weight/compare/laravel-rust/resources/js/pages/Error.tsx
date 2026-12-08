interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <main>
            <span>{error.status}</span>
            <p>{error.message}</p>
        </main>
    );
}
